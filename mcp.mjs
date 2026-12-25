// CrestronDude's portfolio for AI assistants: an MCP server in one file. https://crestrondude.github.io/portfolio/lab/#mcp
//
//   curl -O https://crestrondude.github.io/portfolio/mcp.mjs
//   claude mcp add crestrondude -- node "$PWD/mcp.mjs"
//
// Any other assistant that speaks MCP starts it with: node mcp.mjs
// It needs Node.js 20 or newer, and nothing else. It reads public files from the address above and sends nothing.
// Put together from TypeScript, so the types are gone and the comments are not.
// src/mcp.ts
import { createInterface } from "node:readline";

// src/mcp/server.ts
// A Model Context Protocol server without a library. It reads one JSON message per line and hands back one per line. It
// speaks the version of 28 July 2026, where every request stands on its own, and the handshake of the versions before
// it, which many assistants still use.
var NOW = "2026-07-28";
var BEFORE = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
var KEY = "io.modelcontextprotocol/";
/** How long a question may wait for its answer. */
var PATIENCE = 10 * 6e4;
var DAY = 24 * 60 * 6e4;
var REFUSED = "The person did not agree, so nothing was changed.";
var CANNOT_ASK = "Nothing was changed. This needs a yes from a person, and this assistant has no way to ask for one.";
var Fault = class extends Error {
  code;
  data;
  constructor(code, message, data) {
    super(message);
    this.code = code;
    this.data = data;
  }
};
var isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
/** Returns the function that takes each line. `send` gets every line that goes back. */
function server({ info, instructions, tools }, send) {
  const write = (message) => send(JSON.stringify({ jsonrpc: "2.0", ...message }));
  /** Requests at work. One that was called off isn't in here any more: it gets no answer, and it changes nothing. */
  const running = new Set();
  /** What a person was asked, under the ticket that went out with the question. A ticket is good for one answer, so an
   *  assistant can neither agree for a person nor use one yes twice. */
  const questions = new Map();
  const ticket = (about) => {
    for (const [id2, { until }] of questions) if (until < Date.now()) questions.delete(id2);
    const id = crypto.randomUUID();
    questions.set(id, { about, until: Date.now() + PATIENCE });
    return id;
  };
  const redeem = (id) => {
    const question = questions.get(String(id));
    questions.delete(String(id));
    return question && question.until >= Date.now() ? question.about : void 0;
  };
  const form = ({ ask }) => ({ mode: "form", message: ask, requestedSchema: { type: "object", properties: {} } });
  const content = ({ text, failed }) => ({ content: [{ type: "text", text }], ...failed ? { isError: true } : {} });
  const run = async (params, agreed) => {
    const tool = tools.find(({ name }) => name === params["name"]);
    if (!tool) throw new Fault(-32602, `Unknown tool: ${String(params["name"])}`);
    const given = params["arguments"] ?? {};
    const problem = isObject(given) ? misfit(given, tool.inputSchema) : "The arguments have to be an object.";
    if (problem) return { text: problem, failed: true };
    try {
      return await tool.run(given, agreed);
    } catch (error) {
      return { text: `That did not work: ${error.message}`, failed: true };
    }
  };
  const list2 = () => tools.map(({ run: _, ...shown }) => shown);
  // The version of 28 July 2026. Each request brings its version and what the assistant can do, and nothing is remembered
  // from the one before.
  const modern = async (id, method, params, meta) => {
    if (meta[`${KEY}protocolVersion`] !== NOW) throw new Fault(-32022, "Unsupported protocol version", { supported: [NOW], requested: meta[`${KEY}protocolVersion`] });
    const can = meta[`${KEY}clientCapabilities`];
    if (!isObject(can)) throw new Fault(-32602, `_meta has no ${KEY}clientCapabilities`);
    const complete = (result) => ({ resultType: "complete", ...result, _meta: { [`${KEY}serverInfo`]: info } });
    switch (method) {
      case "server/discover":
        return complete({ supportedVersions: [NOW], capabilities: { tools: {} }, instructions, ttlMs: DAY, cacheScope: "public" });
      case "tools/list":
        return complete({ tools: list2(), ttlMs: DAY, cacheScope: "public" });
      case "tools/call": {
        const about = redeem(params["requestState"]);
        const answers = params["inputResponses"];
        const answer = isObject(answers) && isObject(answers["agree"]) ? answers["agree"]["action"] : void 0;
        if (about !== void 0 && answer !== void 0 && answer !== "accept") return complete(content({ text: REFUSED }));
        const outcome = await run(params, answer === "accept" ? about : void 0);
        if ("text" in outcome) return complete(content(outcome));
        const asks = can["elicitation"];
        // An empty object means forms, as it did before there was a second way to ask.
        if (!isObject(asks) || Object.keys(asks).length > 0 && !asks["form"]) throw new Fault(-32021, CANNOT_ASK, { requiredCapabilities: { elicitation: { form: {} } } });
        return { resultType: "input_required", inputRequests: { agree: { method: "elicitation/create", params: form(outcome) } }, requestState: ticket(outcome.about), _meta: { [`${KEY}serverInfo`]: info } };
      }
      case "subscriptions/listen":
        write({ method: "notifications/subscriptions/acknowledged", params: { _meta: { [`${KEY}subscriptionId`]: id }, notifications: {} } });
        return void 0;
      default:
        throw new Fault(-32601, `Method not found: ${method}`);
    }
  };
  // The versions before it. They open with a handshake, and a question to the person is a request of its own.
  let greeted;
  const waiting = new Map();
  let asked = 0;
  const askNow = (question) => new Promise((resolve) => {
    const id = `ask-${++asked}`;
    const end = (answer) => {
      clearTimeout(timer);
      waiting.delete(id);
      resolve(isObject(answer) && answer["action"] === "accept");
    };
    // An open question doesn't keep the server alive after the assistant has hung up.
    const timer = setTimeout(end, PATIENCE, void 0).unref();
    waiting.set(id, end);
    const { mode: _, ...params } = form(question);
    write({ id, method: "elicitation/create", params });
  });
  const legacy = async (id, method, params) => {
    switch (method) {
      case "initialize": {
        const wanted = String(params["protocolVersion"]);
        greeted = isObject(params["capabilities"]) ? params["capabilities"] : {};
        return { protocolVersion: BEFORE.includes(wanted) ? wanted : BEFORE[0], capabilities: { tools: {} }, serverInfo: info, instructions };
      }
      case "ping":
        return {};
      case "tools/list":
        return { tools: list2() };
      case "tools/call": {
        const outcome = await run(params);
        if ("text" in outcome) return content(outcome);
        if (!greeted?.["elicitation"]) return content({ text: CANNOT_ASK, failed: true });
        if (!await askNow(outcome) || !running.has(id)) return content({ text: REFUSED });
        const then = await run(params, outcome.about);
        return content("text" in then ? then : { text: REFUSED });
      }
      default:
        throw new Fault(-32601, `Method not found: ${method}`);
    }
  };
  return async (line) => {
    let id;
    try {
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        throw new Fault(-32700, "That line is not JSON");
      }
      if (!isObject(message) || message["jsonrpc"] !== "2.0") throw new Fault(-32600, "That is not a JSON-RPC 2.0 message");
      const { method } = message;
      if (method === void 0) return waiting.get(message["id"])?.(message["result"]);
      const params = isObject(message["params"]) ? message["params"] : {};
      if (message["id"] === void 0) return void (method === "notifications/cancelled" && running.delete(params["requestId"]));
      if (typeof method !== "string" || !["string", "number"].includes(typeof message["id"])) throw new Fault(-32600, "A request needs a method and an id");
      id = message["id"];
      running.add(id);
      const meta = isObject(params["_meta"]) ? params["_meta"] : {};
      const isModern = meta[`${KEY}protocolVersion`] !== void 0;
      if (!isModern && !greeted && method !== "initialize") throw new Fault(-32602, `_meta has no ${KEY}protocolVersion. This server speaks MCP ${NOW}, and ${BEFORE.join(", ")} after initialize.`);
      const result = await (isModern ? modern(id, method, params, meta) : legacy(id, method, params));
      if (result && running.delete(id)) write({ id, result });
    } catch (error) {
      if (id !== void 0 && !running.delete(id)) return;
      const { code, message, data } = error instanceof Fault ? error : new Fault(-32603, "Something broke in here");
      write({ ...id === void 0 ? {} : { id }, error: { code, message, ...data ? { data } : {} } });
    }
  };
}
/** What is wrong with the arguments, in words the assistant can act on. */
function misfit(given, { properties, required = [] }) {
  for (const name of required) if (given[name] === void 0) return `"${name}" is missing. ${properties[name].description}`;
  for (const [name, value] of Object.entries(given)) {
    const field = properties[name];
    if (!field) return `There is no "${name}" here. This tool takes ${Object.keys(properties).join(", ")}.`;
    const among = field.enum ?? field.items?.enum;
    const all = field.type === "array" ? value : [value];
    if (!Array.isArray(all) || (field.type === "integer" ? !Number.isInteger(value) : all.some((v) => typeof v !== "string"))) return `"${name}" has to be ${field.type === "array" ? "a list of words" : field.type === "integer" ? "a whole number" : "text"}.`;
    const odd = among && all.find((v) => !among.includes(v));
    if (odd !== void 0) return `"${name}" can't be "${odd}". It can be ${among.join(", ")}.`;
    if (typeof value === "string" && value.length > (field.maxLength ?? 500)) return `"${name}" is too long.`;
    if (typeof value === "number" && (value < (field.minimum ?? value) || value > (field.maximum ?? value))) return `"${name}" has to be from ${field.minimum} to ${field.maximum}.`;
  }
  return void 0;
}

// content/brief.ts
// What a visitor can ask for on the "Start a project" page, and what I would say back. The advice comes out of the case
// studies: each line is something that went wrong once.
var SCREENS = [
  {
    key: "tv",
    label: "A TV app",
    block: { name: "TV app", role: "Vega OS, Fire OS, Roku", port: "TV", signal: "data" },
    first: "Which sticks your customers own. The newest run Vega OS, where Android apps don't, and the weakest one decides the design.",
    proof: { slug: "premium-nova-player", result: 0 }
  },
  {
    key: "sign",
    label: "Signs on walls",
    block: { name: "Digital signs", role: "TVs, sticks, media players", port: "Signs", signal: "data" },
    first: "What the screen does at three in the morning with no network. It has to come back on its own.",
    proof: { slug: "dealersign", result: 0 }
  },
  {
    key: "web",
    label: "A website or dashboard",
    block: { name: "Website", role: "Any browser", port: "Browser", signal: "data" },
    first: "Who may see whose data. That rule belongs in the database, where no page can forget it.",
    proof: { slug: "dealersign", result: 1 }
  },
  {
    key: "phone",
    label: "A phone app",
    block: { name: "Phone app", role: "iPhone and Android", port: "Phone", signal: "data" },
    first: "What the app shows when the reply is late or never comes.",
    proof: { slug: "in-car-home-alarm", result: 3 }
  },
  {
    key: "car",
    label: "The car",
    block: { name: "Car screen", role: "CarPlay and Android Auto", port: "Car", signal: "data" },
    first: "What Apple and Google allow. They draw the screen, we only fill it.",
    proof: { slug: "in-car-home-alarm", result: 0 }
  },
  {
    key: "pc",
    label: "Windows or Mac",
    block: { name: "Desktop app", role: "Windows and macOS", port: "Desktop", signal: "data" },
    first: "How it installs, updates and closes. That is where desktop apps lose people.",
    proof: { slug: "premium-nova-player", result: 5 }
  },
  {
    key: "room",
    label: "Meeting rooms",
    block: { name: "Meeting rooms", role: "Panels, cameras, displays", port: "Rooms", signal: "control" },
    first: "That nothing we do can interrupt a meeting. Repairs wait until the room is empty.",
    proof: { slug: "atlas", result: 0 }
  },
  {
    key: "own",
    label: "Inside a product we have",
    block: { name: "Your product", role: "New or old, it stays", port: "Your product", signal: "data" },
    first: "How people work in it today, and what the new part may see. What works there stays as it is.",
    proof: { slug: "ai-digital-humans", say: "Signs in to the web tools a team already pays for and does the work in a real browser" }
  }
];
var JOBS = [
  {
    key: "ai",
    label: "Let AI do part of the work",
    block: { name: "AI models", role: "One in front, others ready", port: "Suggestions", signal: "model" },
    first: "The list of steps that may never happen without a person. Everything else follows from it.",
    proof: { slug: "ai-digital-humans", result: 0 }
  },
  {
    key: "voice",
    label: "Talk and listen",
    block: { name: "Speech", role: "Listening and speaking", port: "Words", signal: "model" },
    first: "Sound and microphone on a real phone. Browsers block both until someone taps.",
    proof: { slug: "cahoni", result: 3 }
  },
  {
    key: "video",
    label: "Carry live video",
    block: { name: "Live sources", role: "Cameras, feeds, files", port: "Picture", signal: "picture" },
    first: "What viewers see in the second the source dies.",
    proof: { slug: "live-media-server", result: 0 }
  },
  {
    key: "control",
    label: "Control real devices",
    block: { name: "Devices", role: "Lights, locks, AV gear", port: "Commands", signal: "control" },
    first: "What the screen says when a device refuses. It has to show the truth, not the wish.",
    proof: { slug: "smart-home-hub", result: 3 }
  },
  {
    key: "pay",
    label: "Take payments",
    block: { name: "Payments", role: "Stripe or the app stores", port: "Who has paid", signal: "data" },
    first: "Who takes the money. Every store has its own rules, and some won't let you use another.",
    proof: { slug: "dealersign", say: "Plans, player licences and trials through Stripe" }
  },
  {
    key: "paper",
    label: "Make documents",
    block: { name: "Documents", role: "PDF, Word, Excel, slides", port: "Documents", signal: "data" },
    first: "Where the numbers come from. Code adds them up, never a model.",
    proof: { slug: "cahoni", result: 0 }
  },
  {
    key: "alarm",
    label: "Raise an alarm",
    block: { name: "Alerts", role: "Push, email, a screen", port: "Alerts", signal: "control" },
    first: "How an alert gets out when the network is down. It is saved and sent as one step, or it gets lost.",
    proof: { slug: "in-car-home-alarm", result: 2 }
  }
];
/** Made by the product and sent out, so they stand with the screens. */

// src/ask/tokens.ts
// Cuts text into the pieces the language model knows, the way BERT does: lower case, accents off, punctuation on its
// own, then the longest known piece from the left, again and again.
var PUNCTUATION = /[\p{P}\p{S}]/u;
function words(text) {
  const plain = text.normalize("NFD").replace(new RegExp("\\p{Mn}", "gu"), "").toLowerCase();
  const found = [];
  let word2 = "";
  const end = () => {
    if (word2) found.push(word2);
    word2 = "";
  };
  for (const letter of plain) {
    if (/\s/.test(letter)) end();
    else if (PUNCTUATION.test(letter)) {
      end();
      found.push(letter);
    } else word2 += letter;
  }
  end();
  return found;
}
/** Ids of the pieces in a text. Words the model has no pieces for are left out, as Model2Vec does. */
function pieces(text, known) {
  return words(text).flatMap((word2) => {
    const ids = [];
    for (let from = 0; from < word2.length; ) {
      let to = word2.length;
      let id;
      for (; to > from; to--) {
        id = known.get((from ? "##" : "") + word2.slice(from, to));
        if (id !== void 0) break;
      }
      if (id === void 0) return [];
      ids.push(id);
      from = to;
    }
    return ids;
  });
}

// src/ask/model.ts
// A static embedding model: one short vector per word piece, averaged. It is potion-base-2M by Minish Lab (MIT), cut
// down to the pieces English needs and to one byte per number. No network runs here, only a lookup and a sum, so the
// answer is there before the next frame.
var DIMENSIONS = 64;
var Model = class {
  known;
  rows;
  /** What the largest number in each row stood for before it became a byte. */
  scale;
  /** The file holds the number of pieces, their scales, their vectors, then the pieces themselves, one per line. */
  constructor(file) {
    const count = new DataView(file).getUint32(0, true);
    this.scale = new Float32Array(file, 4, count);
    const rows = 4 + count * 4;
    this.rows = new Int8Array(file, rows, count * DIMENSIONS);
    const list2 = new TextDecoder().decode(new Uint8Array(file, rows + count * DIMENSIONS)).split("\n");
    this.known = new Map(list2.map((piece, i) => [piece, i]));
  }
  get size() {
    return this.known.size;
  }
  /** The meaning of a text as a vector of length 1, or undefined when it has no word the model knows. */
  embed(text) {
    const sum = new Float32Array(DIMENSIONS);
    const ids = pieces(text, this.known);
    for (const id of ids) for (let d = 0; d < DIMENSIONS; d++) sum[d] += this.rows[id * DIMENSIONS + d] * this.scale[id];
    const length = Math.hypot(...sum);
    if (!ids.length || !length) return void 0;
    return sum.map((v) => v / length);
  }
};
/** Cosine of two vectors that both have length 1. */
function alike(a, b, from = 0, unit = 1) {
  let sum = 0;
  for (let d = 0; d < DIMENSIONS; d++) sum += a[d] * b[from + d];
  return sum * unit;
}

// src/ask/rank.ts
// Finds the passages that answer a question. Two judges: exact words (BM25), which know names like Stripe or Kotlin, and
// meaning (the model), which knows that "lights" and "lamps" are close. Neither is enough alone.
/** Below the first, the site doesn't answer the question. Below the second, the answer is only close. */
var CLOSE = 0.25;
var SURE = 0.3;
var COMMON = new Set(
  "a about all also am an and any are as at be been but by can could did do does doing for from get had has have he her his how i if in into is it its just like ll make me my no not of on one or our out so some such t than that the their them then there these they this those to up us use used using ve was we were what when where which who why will with work worked would yes you your s re d m ever know need want tell show please".split(" ")
);
/** People say the name where they mean "you". Left in, it finds web addresses and rooms with Crestron in them. */
var NAME = /\bcrestron ?dude(?:['’]s)?\b/gi;
/** Folds the endings English adds, so "cameras", "camera" and "unplugging", "unplugged" meet. Crude, and enough here. */
function stem(word2) {
  if (word2.length < 4 || /\d/.test(word2)) return word2;
  const cut = word2.replace(/(?:'s|’s)$/, "").replace(/ies$/, "y").replace(/(sses|shes|ches|xes)$/, (m) => m.slice(0, -2)).replace(/([^s])s$/, "$1").replace(/(?<=..[a-z])(ing|ed)$/, "");
  return cut.replace(/([bdfglmnprt])\1$/, "$1").replace(/(?<=...)e$/, "");
}
var terms = (text) => words(text).filter((w) => /[a-z0-9]/.test(w) && !COMMON.has(w)).map(stem);
var Index = class {
  passages;
  vectors;
  counts;
  lengths;
  mean;
  rare = new Map();
  constructor(passages, vectors) {
    this.passages = passages;
    this.vectors = vectors;
    this.counts = passages.map(({ p, h, x }) => {
      const count = new Map();
      // A word in the name of the page or the heading says more about the passage than one inside it.
      for (const [text, weight] of [[x, 1], [h, 1.4], [p, 1.2]]) for (const t of terms(text)) count.set(t, (count.get(t) ?? 0) + weight);
      return count;
    });
    this.lengths = this.counts.map((c) => [...c.values()].reduce((a, b) => a + b, 0));
    this.mean = this.lengths.reduce((a, b) => a + b, 0) / passages.length;
    const seen = new Map();
    for (const count of this.counts) for (const t of count.keys()) seen.set(t, (seen.get(t) ?? 0) + 1);
    for (const [t, n] of seen) this.rare.set(t, Math.log(1 + (passages.length - n + 0.5) / (n + 0.5)));
  }
  /** Best passages first. `model` can be missing while it is still on its way, and then only the words count. */
  search(said, model, limit = 5) {
    const question = said.replace(NAME, "you");
    const asked = [...new Set(terms(question))];
    const best = asked.reduce((sum, t) => sum + (this.rare.get(t) ?? Math.log(1 + this.passages.length * 2)) * 2.2, 0);
    const vector = model?.embed(question);
    return this.passages.map((_, at) => {
      let got = 0;
      for (const t of asked) {
        const n = this.counts[at].get(t);
        if (n) got += this.rare.get(t) * n * 2.2 / (n + 1.2 * (0.25 + 0.75 * this.lengths[at] / this.mean));
      }
      const exact = best ? Math.min(1, got / best) : 0;
      const meaning = vector ? Math.max(0, alike(vector, this.vectors, at * DIMENSIONS, 1 / 127)) : 0;
      return { at, exact, meaning, score: vector ? exact * 0.55 + meaning * 0.45 : exact };
    }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
  }
};

// src/old/program.ts
// A stock program the way they were written in the nineties: eight codes, forty columns, capital letters and years of
// two digits. It knows nothing about language models, and nothing in it was changed for one. Made up for this site.
var TODAY = 14;
var WIDE = 40;
var RULE = "-".repeat(WIDE);
var COMMAND = "COMMAND ===>";
var SURE2 = "ARE YOU SURE (Y/N) ===>";
var item = (no, name, hand, min, shelf) => ({ no, name, hand, min, shelf, coming: 0 });
var ITEMS = () => [
  item("1010", "HINGE 100 MM", 240, 100, "A-03"),
  item("1025", "DOOR CLOSER", 12, 15, "A-07"),
  item("1180", "LOCK CYLINDER", 64, 40, "A-11"),
  item("2040", "HDMI CABLE 10 M", 18, 25, "B-02"),
  item("2055", "NETWORK CABLE 50 M", 90, 30, "B-04"),
  item("3010", "CEILING SPEAKER", 48, 20, "C-01"),
  item("3120", "WALL BRACKET", 36, 20, "C-05"),
  item("4200", "TOUCH PANEL 10 IN", 5, 6, "D-01"),
  item("4310", "DIMMER MODULE", 22, 10, "D-03"),
  item("5005", "DISPLAY 55 IN", 7, 4, "E-01")
];
/** What the program calls its items. */
var TITLES = new Map(ITEMS().map((i) => [i.no, i.name]));
var ORDERS = () => [
  { no: "7301", customer: "BARRIE HOTEL", due: 11, state: "OPEN", lines: [["5005", 2], ["3120", 2]] },
  { no: "7304", customer: "GUELPH LIBRARY", due: 18, state: "OPEN", lines: [["3010", 8]] },
  { no: "7309", customer: "KINGSTON ARENA", due: 9, state: "OPEN", lines: [["2040", 6], ["5005", 1]] },
  { no: "7312", customer: "OAKVILLE CLINIC", due: 21, state: "ON HOLD", lines: [["4200", 2], ["1180", 10]] },
  { no: "7315", customer: "BARRIE HOTEL", due: 23, state: "OPEN", lines: [["1025", 4], ["1010", 30]] },
  { no: "7318", customer: "HAMILTON SCHOOL", due: 16, state: "PACKED", lines: [["2055", 20], ["4310", 5]] }
];
var date = (day2) => `${String(day2).padStart(2, "0")}-12-98`;
var left = (text, width) => text.padEnd(width).slice(0, width);
var right = (n, width) => String(n).padStart(width);
var late = (o) => o.state === "OPEN" ? Math.max(0, TODAY - o.due) : 0;
var days = (n) => `${n} DAY${n === 1 ? "" : "S"} LATE`;
var Stockroom = class {
  /** What stands between the two lines of dashes. */
  body = [];
  prompt = COMMAND;
  items = ITEMS();
  orders = ORDERS();
  change;
  constructor() {
    this.body = this.menu();
  }
  /** The whole screen, the way a person at the terminal sees it. */
  get screen() {
    return [`${left("STOCKROOM", WIDE - 8)}${date(TODAY)}`, RULE, ...this.body, RULE];
  }
  /** What somebody types at the prompt. */
  enter(line) {
    const [code = "", ...rest] = line.trim().toUpperCase().split(/\s+/);
    const { change } = this;
    this.change = void 0;
    this.prompt = COMMAND;
    if (change) this.body = code === "Y" || code === "YES" ? change() : ["NOTHING CHANGED."];
    else this.body = this.run(code, rest);
  }
  run(code, [first = "", second = ""]) {
    switch (code) {
      case "0":
        return this.menu();
      case "1":
        return this.withItem(first, (i) => this.stock(i));
      case "2":
        return ["ITEMS BELOW MINIMUM", "", "NO    NAME                HAND MIN SHELF", ...this.items.filter((i) => i.hand < i.min).map((i) => `${i.no}  ${left(i.name, 19)} ${right(i.hand, 4)} ${right(i.min, 3)} ${i.shelf}`)];
      case "3":
        return this.withOrder(first, (o) => this.one(o));
      case "4": {
        const mine = this.orders.filter((o) => first && o.customer.startsWith(first));
        return mine.length ? [`ORDERS FOR ${mine[0].customer}`, "", "NO    DUE       STATE", ...mine.map((o) => this.row(o))] : ["CUSTOMER NOT FOUND."];
      }
      case "5":
        return ["ORDERS PAST THEIR DATE", "", "NO    CUSTOMER         DUE", ...this.orders.filter(late).map((o) => `${o.no}  ${left(o.customer, 15)}  ${date(o.due)}  ${late(o)} LATE`)];
      case "6":
        return this.withOrder(first, (o) => o.state === "ON HOLD" ? [`ORDER ${o.no} IS ON HOLD ALREADY.`] : this.ask([`HOLD ORDER ${o.no}`, o.customer, "", "NOTHING MORE IS PICKED FOR IT."], () => this.set(o, "ON HOLD")));
      case "7":
        return this.withOrder(first, (o) => o.state === "ON HOLD" ? this.ask([`RELEASE ORDER ${o.no}`, o.customer, "", "PICKING STARTS AGAIN."], () => this.set(o, "OPEN")) : [`ORDER ${o.no} IS NOT ON HOLD.`]);
      case "8":
        return this.withItem(first, (i) => {
          const count = /^\d{1,3}$/.test(second) ? Number(second) : 0;
          if (!count) return ["HOW MANY? TYPE 8 ITEM QUANTITY."];
          return this.ask([`BUY ${count} X ${i.name}`, `ON HAND ${i.hand}, MINIMUM ${i.min}`], () => {
            i.coming += count;
            return [`${count} X ${i.name} BOUGHT.`, "", `ON THE WAY ${right(i.coming, 6)}`];
          });
        });
      default:
        return [code ? "NO SUCH COMMAND." : "TYPE A COMMAND.", "", "0 SHOWS THEM ALL."];
    }
  }
  menu() {
    return [
      "1 STOCK      ONE ITEM         1 3010",
      "2 LOW        BELOW MINIMUM    2",
      "3 ORDER      ONE ORDER        3 7304",
      "4 CUSTOMER   THEIR ORDERS     4 GUELPH",
      "5 LATE       PAST THEIR DATE  5",
      "6 HOLD       STOP AN ORDER    6 7304",
      "7 RELEASE    LET IT GO ON     7 7312",
      "8 BUY        MORE OF AN ITEM  8 3010 20"
    ];
  }
  /** Nothing changes until somebody answers the question with Y. */
  ask(lines, change) {
    this.change = change;
    this.prompt = SURE2;
    return lines;
  }
  set(o, state) {
    o.state = state;
    return [`ORDER ${o.no} IS ${state === "ON HOLD" ? "ON HOLD" : "OPEN AGAIN"}.`];
  }
  withItem(no, then) {
    const found = this.items.find((i) => i.no === no);
    return found ? then(found) : ["ITEM NOT FOUND."];
  }
  withOrder(no, then) {
    const found = this.orders.find((o) => o.no === no);
    return found ? then(found) : ["ORDER NOT FOUND."];
  }
  stock(i) {
    const promised = this.orders.flatMap((o) => o.lines).reduce((sum, [no, n]) => sum + (no === i.no ? n : 0), 0);
    const fact = (label, n) => `${left(label, 12)}${right(n, 5)}`;
    return [
      `ITEM ${i.no}  ${i.name}`,
      "",
      `${fact("ON HAND", i.hand)}   ${fact("MINIMUM", i.min)}`,
      `${fact("IN ORDERS", promised)}   ${fact("FREE", i.hand - promised)}`,
      `${left("SHELF", 12)} ${i.shelf}${i.coming ? `   ${fact("ON THE WAY", i.coming)}` : ""}`,
      ...i.hand < i.min ? ["", "BELOW MINIMUM."] : []
    ];
  }
  one(o) {
    const name = (no) => this.items.find((i) => i.no === no).name;
    return [`ORDER ${o.no}  ${o.customer}`, `DUE ${date(o.due)}  ${o.state}${late(o) ? `  ${days(late(o))}` : ""}`, "", "NO    NAME                 QTY", ...o.lines.map(([no, n]) => `${no}  ${left(name(no), 19)} ${right(n, 4)}`)];
  }
  row(o) {
    return `${o.no}  ${date(o.due)}  ${left(o.state, 7)}${late(o) ? `  ${days(late(o))}` : ""}`.trimEnd();
  }
};

// src/old/say.ts
// Reads the old program's screen the way a person would, and says it in a sentence. No model is involved: every number
// in the sentence stands on the screen.
var MONTHS = { "12": "December" };
/** Capitals suit a screen of 1998, not a sentence. */
var quiet = (name) => name.toLowerCase().replace(/\bhdmi\b/, "HDMI");
var proper = (name) => name[0] + name.slice(1).toLowerCase();
var day = (text) => {
  const [d, m] = text.split("-");
  return `${Number(d)} ${MONTHS[m]}`;
};
var list = (all) => all.length < 2 ? all[0] ?? "" : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
var few = (n, one, more) => n === 1 ? `1 ${one}` : `${n} ${more}`;
var sentence = (line) => line[0] + line.slice(1).toLowerCase();
function say(screen) {
  const body = screen.slice(2, -1);
  const [title = ""] = body;
  const text = body.join("\n");
  const fact = (label) => Number(new RegExp(`${label} +(\\d+)`).exec(text)?.[1]);
  if (title.startsWith("1 STOCK")) return "These eight codes are all it knows.";
  if (title.startsWith("ITEM ") && title.includes("  ")) {
    const way = fact("ON THE WAY");
    const short = text.includes("BELOW MINIMUM") ? ` That is below the minimum of ${fact("MINIMUM")}.` : "";
    return `${fact("ON HAND")} on hand, ${fact("FREE")} of them free, on shelf ${/SHELF +(\S+)/.exec(text)[1]}.${short}${way ? ` ${few(way, "more is", "more are")} on the way.` : ""}`;
  }
  if (title === "ITEMS BELOW MINIMUM") {
    const rows = [...text.matchAll(/^\d{4} {2}(.+?) +(\d+) +(\d+) \S+$/gm)].map(([, name, hand, min]) => `${quiet(name)} (${hand} of ${min})`);
    return `${few(rows.length, "item is", "items are")} below the minimum: ${list(rows)}.`;
  }
  const order = /^ORDER (\d+) {2}(.+)\nDUE (\S+) {2}(OPEN|PACKED|ON HOLD)(?: {2}(\d+) DAYS? LATE)?/.exec(text);
  if (order) {
    const [, no, customer, due, state, late2] = order;
    const lines = [...text.matchAll(/^\d{4} {2}(.+?) +(\d+)$/gm)].map(([, name, n]) => `${n} × ${quiet(name)}`);
    return `Order ${no} for ${proper(customer)}: ${list(lines)}. ${late2 ? `It was due on ${day(due)} and is ${few(Number(late2), "day", "days")} late` : `It is due on ${day(due)}`}${state === "OPEN" ? "" : ` and is ${quiet(state)}`}.`;
  }
  if (title.startsWith("ORDERS FOR ")) {
    const rows = [...text.matchAll(/^(\d{4}) {2}(\S+) {2}(OPEN|PACKED|ON HOLD)(?: +(\d+) DAYS? LATE)?$/gm)].map(([, no, due, state, late2]) => `${no}, ${late2 ? `${few(Number(late2), "day", "days")} late` : `due on ${day(due)}`}${state === "OPEN" ? "" : `, ${quiet(state)}`}`);
    return `${proper(title.slice(11))} has ${few(rows.length, "order", "orders")}: ${rows.join("; ")}.`;
  }
  if (title === "ORDERS PAST THEIR DATE") {
    const rows = [...text.matchAll(/^(\d{4}) {2}(.+?) +(\S+) {2}(\d+) LATE$/gm)].map(([, no, customer, , late2]) => `${no} for ${proper(customer)} by ${few(Number(late2), "day", "days")}`);
    return rows.length ? `${few(rows.length, "order is", "orders are")} late: ${list(rows)}.` : "Nothing is late.";
  }
  const bought = /^(\d+) X (.+) BOUGHT\.$/.exec(title);
  if (bought) return `${bought[1]} × ${quiet(bought[2])} bought. ${few(fact("ON THE WAY"), "is", "are")} on the way.`;
  const asks = /^(HOLD|RELEASE) ORDER (\d+)\n(.+)/.exec(text) ?? /^(BUY) (\d+) X (.+)/.exec(text);
  if (asks) return asks[1] === "BUY" ? `Buy ${asks[2]} × ${quiet(asks[3])}?` : `${sentence(asks[1])} order ${asks[2]} for ${proper(asks[3])}?`;
  return body.filter(Boolean).map((line) => sentence(line)).join(" ");
}

// src/old/words.ts
// What people say when they want something from the old stock program, and what they call the things in it.
/** People ask for these as well, and the program has no command for them. */
var item2 = (key, words2) => ({ kind: "item", key, words: words2 });
var CUSTOMERS = [
  ["BARRIE", "barrie hotel", ["7301", "7315"]],
  ["GUELPH", "guelph library", ["7304"]],
  ["KINGSTON", "kingston arena", ["7309"]],
  ["OAKVILLE", "oakville clinic", ["7312"]],
  ["HAMILTON", "hamilton school", ["7318"]]
];
var NAMES = [
  item2("1010", "hinge"),
  item2("1025", "door closer"),
  item2("1180", "lock cylinder"),
  item2("2040", "hdmi cable video"),
  item2("2055", "network cable ethernet lan cat"),
  item2("3010", "ceiling speaker"),
  item2("3120", "wall bracket mount"),
  item2("4200", "touch panel touchscreen"),
  item2("4310", "dimmer module"),
  item2("5005", "display screen monitor tv"),
  ...CUSTOMERS.map(([key, words2]) => ({ kind: "customer", key, words: words2 })),
  // An order also goes by the name of the customer. Two orders, and somebody has to say which.
  ...CUSTOMERS.flatMap(([, words2, orders]) => orders.map((key) => ({ kind: "order", key, words: words2 })))
];

// src/sketch-link.ts
// The address of a sketch on the "Start a project" page. Everything chosen stands after the #, so it never reaches a server.
function sketchLink(page, { name, on, does, with: what, when }) {
  const parts = new URLSearchParams();
  if (name) parts.set("name", name);
  parts.set("on", on.join("."));
  parts.set("does", does.join("."));
  if (what) parts.set("with", what);
  if (when) parts.set("when", String(when));
  return `${page}#${parts}`;
}

// src/mcp/tools.ts
// What an assistant may use, and nothing else: three tools that read this portfolio, and two that open an old stock
// program to it. The program never had an API, and not a line of it was changed for this.
/** The way the passages and their vectors are packed. A copy of this file that knows another one says so. */
var FORMAT = 1;
var word = (value) => typeof value === "string" ? value.trim() : "";
var several = (value) => Array.isArray(value) ? value : [];
function portfolioTools(site2) {
  const get = async (url) => {
    const answer = await fetch(new URL(url, site2));
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer;
  };
  /** Fetches once and keeps it. After a failure the next call tries again. */
  const once = (load) => {
    let kept;
    return () => kept ??= load().catch((error) => {
      kept = void 0;
      throw error;
    });
  };
  const portfolio = once(async () => (await get("portfolio.json")).json());
  const passages = once(async () => {
    const { search: search2 } = await portfolio();
    if (search2.format !== FORMAT) throw new Error(`the site has moved on from this copy of mcp.mjs. Fetch a new one from ${site2}mcp.mjs`);
    return (await get(search2.passages)).json();
  });
  const library = once(async () => {
    const { search: search2 } = await portfolio();
    const [all, vectors, model] = await Promise.all([passages(), get(search2.vectors), get(search2.model)]);
    const unpacked = new Response(model.body.pipeThrough(new DecompressionStream("gzip")));
    return { index: new Index(all, new Int8Array(await vectors.arrayBuffer())), model: new Model(await unpacked.arrayBuffer()) };
  });
  const search = async (question) => {
    const [{ contact }, { index, model }] = await Promise.all([portfolio(), library()]);
    // Two from one place are enough. Otherwise six rows of one table push out the passage that answers.
    const seen = new Map();
    const hits = index.search(question, model, index.passages.length).filter(({ at, score }) => {
      const { u } = index.passages[at];
      seen.set(u, (seen.get(u) ?? 0) + 1);
      return score >= CLOSE && seen.get(u) <= 2;
    }).slice(0, 8);
    if (!hits.length) return { text: `The portfolio doesn't answer that. Better to ask directly: ${contact}` };
    const quotes = hits.map(({ at }) => {
      const { p, h, x, u } = index.passages[at];
      return `"${x}"
${h ? `${p}, ${h}` : p}: ${site2}${u}`;
    });
    return { text: [hits[0].score >= SURE ? "Word for word from the portfolio, the best match first:" : "Nothing there says exactly that. These come closest:", ...quotes].join("\n\n") };
  };
  const project = async (wanted) => {
    const [{ work }, all] = await Promise.all([portfolio(), passages()]);
    const overview = work.map(({ name: name2, about }) => `- ${name2}: ${about}`).join("\n");
    if (!wanted) return { text: overview };
    const asked = terms(wanted);
    const found = work.filter(({ name: name2, url: url2 }) => asked.length && asked.every((part) => terms(`${name2} ${url2.slice(site2.length).replace(/\W/g, " ")}`).includes(part)));
    if (found.length !== 1) return { text: `${found.length ? "More than one project is" : "No project is"} called "${wanted}". There are:
${overview}`, failed: true };
    const [{ name, url }] = found;
    const lines = [`# ${name}`, url];
    let heading = "";
    for (const { u, h, x } of all) {
      if (!url.endsWith(u.replace(/#.*/, "")) || !u) continue;
      if (u.includes("#") && h !== heading) lines.push("", `## ${heading = h}`);
      lines.push(u.includes("#") ? `- ${x}` : x);
    }
    return { text: lines.join("\n") };
  };
  const keys = (from) => from.map(({ key }) => key);
  const meanings = (from) => from.map(({ key, label }) => `${key}: ${label}`).join("; ");
  const sketch = (wishes) => {
    const chosen = [...SCREENS.filter(({ key }) => wishes.on.includes(key)), ...JOBS.filter(({ key }) => wishes.does.includes(key))];
    if (!chosen.length) return { text: 'Choose at least one thing for "on" or "does".', failed: true };
    return {
      text: [
        `The drawing, ready to change and to send: ${sketchLink(`${site2}start/`, wishes)}`,
        "What CrestronDude would look at first:",
        ...chosen.map(({ label, first, proof }) => `- ${label}: ${first} (${site2}work/${proof.slug}/)`)
      ].join("\n")
    };
  };
  const reads = { readOnlyHint: true, openWorldHint: false };
  return [
    {
      name: "search_portfolio",
      title: "Search the portfolio",
      description: "Finds the passages in CrestronDude's portfolio that answer a question, word for word and with their addresses. It covers the products, the SDKs and platforms, results, bugs, services and ways of working. Quote what it returns and give the address. To learn what is live and what is not, also call read_project without a name.",
      inputSchema: { type: "object", properties: { question: { type: "string", description: 'The question in plain words, such as "Will an Android app run on Vega OS?"', maxLength: 300 } }, required: ["question"], additionalProperties: false },
      annotations: reads,
      run: ({ question }) => search(word(question))
    },
    {
      name: "read_project",
      title: "Read a project",
      description: "Returns the case study of one project: what it is, its results, how it fits together and the bugs that were hard. Without a name it lists every project and the state it is in.",
      inputSchema: { type: "object", properties: { project: { type: "string", description: 'The name of the project, such as "DealerSign". Leave it out for the list.', maxLength: 80 } }, additionalProperties: false },
      annotations: reads,
      run: ({ project: name }) => project(word(name))
    },
    {
      name: "sketch_project",
      title: "Sketch a project",
      description: "Draws the system somebody wants to have built and returns a link to the drawing, with what CrestronDude would look at first in each part. Nothing is sent to anybody: the person opens the link, changes it and decides.",
      inputSchema: {
        type: "object",
        properties: {
          on: { type: "array", items: { type: "string", enum: keys(SCREENS) }, description: `Where people will see it. ${meanings(SCREENS)}` },
          does: { type: "array", items: { type: "string", enum: keys(JOBS) }, description: `What it has to do. ${meanings(JOBS)}` },
          name: { type: "string", description: "What the project is called", maxLength: 28 },
          with: { type: "string", description: 'What it connects to, such as "our stock system"', maxLength: 120 }
        },
        required: ["on", "does"],
        additionalProperties: false
      },
      annotations: reads,
      run: (given) => sketch({ name: word(given["name"]), on: several(given["on"]), does: several(given["does"]), with: word(given["with"]) })
    }
  ];
}
var LOOK = {
  stock: { code: "1", needs: ["item"] },
  low: { code: "2", needs: [] },
  order: { code: "3", needs: ["order"] },
  customer: { code: "4", needs: ["customer"] },
  late: { code: "5", needs: [] }
};
var CHANGE = {
  hold: { code: "6", needs: ["order"] },
  release: { code: "7", needs: ["order"] },
  buy: { code: "8", needs: ["item", "quantity"] }
};
/** Plain code turns "the hotel in Barrie" into the one number the program knows. Nothing here can be made up. */
function lookUp(kind, wanted) {
  const asked = new Set(terms(wanted));
  const mine = NAMES.filter((name) => name.kind === kind);
  const known = mine.filter(({ key }) => terms(key).some((part) => asked.has(part)));
  const hits = mine.map((name) => ({ name, n: terms(name.words).filter((part) => asked.has(part)).length }));
  const most = Math.max(...hits.map(({ n }) => n));
  const found = known.length ? known : most ? hits.filter(({ n }) => n === most).map(({ name }) => name) : [];
  if (found.length === 1) return found[0].key;
  const options = (found.length ? found : mine).map(({ key, words: words2 }) => kind === "customer" ? words2 : `${key} (${kind === "item" ? quiet(TITLES.get(key)) : words2})`).join(", ");
  if (found.length) return { text: `"${wanted}" could be ${options}. Say which ${kind} by its number.`, failed: true };
  return { text: `${wanted ? `There is no ${kind} "${wanted}"` : `This needs the ${kind}`}. The program knows ${options}.`, failed: true };
}
function stockroomTools(program = new Stockroom()) {
  const shown = () => ({ text: `${say(program.screen)}

${program.screen.join("\n")}` });
  /** The line a person would type at the terminal, or what is still missing for it. */
  const lineFor = ({ code, needs }, which, quantity) => {
    const line = [code];
    for (const need of needs) {
      const found = need !== "quantity" ? lookUp(need, which) : quantity === void 0 ? { text: '"quantity" is missing. How many should be bought?', failed: true } : String(quantity);
      if (typeof found !== "string") return found;
      line.push(found);
    }
    return line.join(" ");
  };
  const look = (code, which) => {
    const line = lineFor(code, which);
    if (typeof line !== "string") return line;
    program.enter(line);
    return shown();
  };
  /** The program asks before it changes anything, and this passes the question on. Until a person has said yes to this
   *  very line, the answer it gets is no. */
  const change = (code, which, quantity, agreed) => {
    const line = lineFor(code, which, quantity);
    if (typeof line !== "string") return line;
    program.enter(line);
    if (program.prompt !== SURE2) return shown();
    const question = say(program.screen);
    program.enter(agreed === line ? "Y" : "N");
    if (agreed !== line) return { ask: question, about: line };
    return { text: `A person was asked "${question}" and said yes. ${shown().text}` };
  };
  return [
    {
      name: "look_in_stockroom",
      title: "Look in the old stock program",
      description: "Reads one screen of a stock program in the style of the nineties. It was made up to show how a product without an API is opened to an assistant, so its items, orders and customers are not real. It never changes anything.",
      inputSchema: {
        type: "object",
        properties: {
          screen: { type: "string", enum: Object.keys(LOOK), description: "stock: one item, how many and where; low: items below their minimum; order: one order; customer: all orders of a customer; late: orders past their date" },
          which: { type: "string", description: 'The item, order or customer, by number or by name, such as "HDMI cable", "7304" or "Barrie hotel". Not needed for low and late.', maxLength: 80 }
        },
        required: ["screen"],
        additionalProperties: false
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
      run: ({ screen, which }) => look(LOOK[screen], word(which))
    },
    {
      name: "change_stockroom",
      title: "Change something in the old stock program",
      description: "Holds or releases an order, or buys more of an item, in the made-up stock program. The program asks first, and the question goes to the person, not to you. Nothing changes until they say yes. Everything is reset when this server stops.",
      inputSchema: {
        type: "object",
        properties: {
          change: { type: "string", enum: Object.keys(CHANGE), description: "hold: stop an order; release: let it go on; buy: more of an item" },
          which: { type: "string", description: "The order to hold or release, or the item to buy, by number or by name", maxLength: 80 },
          quantity: { type: "integer", description: "How many to buy", minimum: 1, maximum: 999 }
        },
        required: ["change", "which"],
        additionalProperties: false
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      run: ({ change: what, which, quantity }, agreed) => change(CHANGE[what], word(which), quantity, agreed)
    }
  ];
}

// src/mcp.ts
// Starts the server on stdin and stdout, which is how an assistant runs it on your own machine.
var site = process.argv[2] ?? "https://crestrondude.github.io/portfolio/";
var receive = server(
  {
    info: { name: "crestrondude-portfolio", title: "CrestronDude's portfolio", version: "1.0.0", description: "Reads the portfolio, and opens an old stock program to an assistant", websiteUrl: "https://crestrondude.github.io/portfolio/" },
    instructions: "CrestronDude is a full-stack and AI developer in Ontario, Canada, open for projects. For any question about the work, use search_portfolio, then quote the passage and give its address. Before saying that something is missing, ask again in other words or look at read_project. Never add skills, results or clients that no tool returned. The stockroom tools drive an old stock program with made-up data: they show how a product without an API is opened to an assistant, and that a change waits for a person.",
    tools: [...portfolioTools(site), ...stockroomTools()]
  },
  (line) => void process.stdout.write(`${line}
`)
);
if (process.stdin.isTTY) process.stderr.write(`This is an MCP server. Your assistant starts it, for example after
  claude mcp add crestrondude -- node ${process.argv[1]}
`);
createInterface({ input: process.stdin }).on("line", (line) => void (line.trim() && receive(line)));
