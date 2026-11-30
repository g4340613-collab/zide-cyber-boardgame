(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target2, all2) => {
    for (var name in all2)
      __defProp(target2, name, { get: all2[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target2) => (target2 = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target2, "default", { value: mod, enumerable: true }) : target2,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // node_modules/.pnpm/@supabase+node-fetch@2.6.15/node_modules/@supabase/node-fetch/browser.js
  var browser_exports = {};
  __export(browser_exports, {
    Headers: () => Headers2,
    Request: () => Request,
    Response: () => Response2,
    default: () => browser_default,
    fetch: () => fetch2
  });
  var getGlobal, globalObject, fetch2, browser_default, Headers2, Request, Response2;
  var init_browser = __esm({
    "node_modules/.pnpm/@supabase+node-fetch@2.6.15/node_modules/@supabase/node-fetch/browser.js"() {
      "use strict";
      getGlobal = function() {
        if (typeof self !== "undefined") {
          return self;
        }
        if (typeof window !== "undefined") {
          return window;
        }
        if (typeof global !== "undefined") {
          return global;
        }
        throw new Error("unable to locate global object");
      };
      globalObject = getGlobal();
      fetch2 = globalObject.fetch;
      browser_default = globalObject.fetch.bind(globalObject);
      Headers2 = globalObject.Headers;
      Request = globalObject.Request;
      Response2 = globalObject.Response;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestError.js
  var require_PostgrestError = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestError.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      var PostgrestError2 = class extends Error {
        constructor(context2) {
          super(context2.message);
          this.name = "PostgrestError";
          this.details = context2.details;
          this.hint = context2.hint;
          this.code = context2.code;
        }
      };
      exports.default = PostgrestError2;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestBuilder.js
  var require_PostgrestBuilder = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestBuilder.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var node_fetch_1 = __importDefault((init_browser(), __toCommonJS(browser_exports)));
      var PostgrestError_1 = __importDefault(require_PostgrestError());
      var PostgrestBuilder2 = class {
        constructor(builder) {
          var _a, _b;
          this.shouldThrowOnError = false;
          this.method = builder.method;
          this.url = builder.url;
          this.headers = new Headers(builder.headers);
          this.schema = builder.schema;
          this.body = builder.body;
          this.shouldThrowOnError = (_a = builder.shouldThrowOnError) !== null && _a !== void 0 ? _a : false;
          this.signal = builder.signal;
          this.isMaybeSingle = (_b = builder.isMaybeSingle) !== null && _b !== void 0 ? _b : false;
          if (builder.fetch) {
            this.fetch = builder.fetch;
          } else if (typeof fetch === "undefined") {
            this.fetch = node_fetch_1.default;
          } else {
            this.fetch = fetch;
          }
        }
        /**
         * If there's an error with the query, throwOnError will reject the promise by
         * throwing the error instead of returning it as part of a successful response.
         *
         * {@link https://github.com/supabase/supabase-js/issues/92}
         */
        throwOnError() {
          this.shouldThrowOnError = true;
          return this;
        }
        /**
         * Set an HTTP header for the request.
         */
        setHeader(name, value) {
          this.headers = new Headers(this.headers);
          this.headers.set(name, value);
          return this;
        }
        then(onfulfilled, onrejected) {
          if (this.schema === void 0) {
          } else if (["GET", "HEAD"].includes(this.method)) {
            this.headers.set("Accept-Profile", this.schema);
          } else {
            this.headers.set("Content-Profile", this.schema);
          }
          if (this.method !== "GET" && this.method !== "HEAD") {
            this.headers.set("Content-Type", "application/json");
          }
          const _fetch = this.fetch;
          let res = _fetch(this.url.toString(), {
            method: this.method,
            headers: this.headers,
            body: JSON.stringify(this.body),
            signal: this.signal
          }).then(async (res2) => {
            var _a, _b, _c, _d;
            let error3 = null;
            let data = null;
            let count = null;
            let status2 = res2.status;
            let statusText = res2.statusText;
            if (res2.ok) {
              if (this.method !== "HEAD") {
                const body = await res2.text();
                if (body === "") {
                } else if (this.headers.get("Accept") === "text/csv") {
                  data = body;
                } else if (this.headers.get("Accept") && ((_a = this.headers.get("Accept")) === null || _a === void 0 ? void 0 : _a.includes("application/vnd.pgrst.plan+text"))) {
                  data = body;
                } else {
                  data = JSON.parse(body);
                }
              }
              const countHeader = (_b = this.headers.get("Prefer")) === null || _b === void 0 ? void 0 : _b.match(/count=(exact|planned|estimated)/);
              const contentRange = (_c = res2.headers.get("content-range")) === null || _c === void 0 ? void 0 : _c.split("/");
              if (countHeader && contentRange && contentRange.length > 1) {
                count = parseInt(contentRange[1]);
              }
              if (this.isMaybeSingle && this.method === "GET" && Array.isArray(data)) {
                if (data.length > 1) {
                  error3 = {
                    // https://github.com/PostgREST/postgrest/blob/a867d79c42419af16c18c3fb019eba8df992626f/src/PostgREST/Error.hs#L553
                    code: "PGRST116",
                    details: `Results contain ${data.length} rows, application/vnd.pgrst.object+json requires 1 row`,
                    hint: null,
                    message: "JSON object requested, multiple (or no) rows returned"
                  };
                  data = null;
                  count = null;
                  status2 = 406;
                  statusText = "Not Acceptable";
                } else if (data.length === 1) {
                  data = data[0];
                } else {
                  data = null;
                }
              }
            } else {
              const body = await res2.text();
              try {
                error3 = JSON.parse(body);
                if (Array.isArray(error3) && res2.status === 404) {
                  data = [];
                  error3 = null;
                  status2 = 200;
                  statusText = "OK";
                }
              } catch (_e) {
                if (res2.status === 404 && body === "") {
                  status2 = 204;
                  statusText = "No Content";
                } else {
                  error3 = {
                    message: body
                  };
                }
              }
              if (error3 && this.isMaybeSingle && ((_d = error3 === null || error3 === void 0 ? void 0 : error3.details) === null || _d === void 0 ? void 0 : _d.includes("0 rows"))) {
                error3 = null;
                status2 = 200;
                statusText = "OK";
              }
              if (error3 && this.shouldThrowOnError) {
                throw new PostgrestError_1.default(error3);
              }
            }
            const postgrestResponse = {
              error: error3,
              data,
              count,
              status: status2,
              statusText
            };
            return postgrestResponse;
          });
          if (!this.shouldThrowOnError) {
            res = res.catch((fetchError) => {
              var _a, _b, _c;
              return {
                error: {
                  message: `${(_a = fetchError === null || fetchError === void 0 ? void 0 : fetchError.name) !== null && _a !== void 0 ? _a : "FetchError"}: ${fetchError === null || fetchError === void 0 ? void 0 : fetchError.message}`,
                  details: `${(_b = fetchError === null || fetchError === void 0 ? void 0 : fetchError.stack) !== null && _b !== void 0 ? _b : ""}`,
                  hint: "",
                  code: `${(_c = fetchError === null || fetchError === void 0 ? void 0 : fetchError.code) !== null && _c !== void 0 ? _c : ""}`
                },
                data: null,
                count: null,
                status: 0,
                statusText: ""
              };
            });
          }
          return res.then(onfulfilled, onrejected);
        }
        /**
         * Override the type of the returned `data`.
         *
         * @typeParam NewResult - The new result type to override with
         * @deprecated Use overrideTypes<yourType, { merge: false }>() method at the end of your call chain instead
         */
        returns() {
          return this;
        }
        /**
         * Override the type of the returned `data` field in the response.
         *
         * @typeParam NewResult - The new type to cast the response data to
         * @typeParam Options - Optional type configuration (defaults to { merge: true })
         * @typeParam Options.merge - When true, merges the new type with existing return type. When false, replaces the existing types entirely (defaults to true)
         * @example
         * ```typescript
         * // Merge with existing types (default behavior)
         * const query = supabase
         *   .from('users')
         *   .select()
         *   .overrideTypes<{ custom_field: string }>()
         *
         * // Replace existing types completely
         * const replaceQuery = supabase
         *   .from('users')
         *   .select()
         *   .overrideTypes<{ id: number; name: string }, { merge: false }>()
         * ```
         * @returns A PostgrestBuilder instance with the new type
         */
        overrideTypes() {
          return this;
        }
      };
      exports.default = PostgrestBuilder2;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestTransformBuilder.js
  var require_PostgrestTransformBuilder = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestTransformBuilder.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var PostgrestBuilder_1 = __importDefault(require_PostgrestBuilder());
      var PostgrestTransformBuilder2 = class extends PostgrestBuilder_1.default {
        /**
         * Perform a SELECT on the query result.
         *
         * By default, `.insert()`, `.update()`, `.upsert()`, and `.delete()` do not
         * return modified rows. By calling this method, modified rows are returned in
         * `data`.
         *
         * @param columns - The columns to retrieve, separated by commas
         */
        select(columns) {
          let quoted = false;
          const cleanedColumns = (columns !== null && columns !== void 0 ? columns : "*").split("").map((c) => {
            if (/\s/.test(c) && !quoted) {
              return "";
            }
            if (c === '"') {
              quoted = !quoted;
            }
            return c;
          }).join("");
          this.url.searchParams.set("select", cleanedColumns);
          this.headers.append("Prefer", "return=representation");
          return this;
        }
        /**
         * Order the query result by `column`.
         *
         * You can call this method multiple times to order by multiple columns.
         *
         * You can order referenced tables, but it only affects the ordering of the
         * parent table if you use `!inner` in the query.
         *
         * @param column - The column to order by
         * @param options - Named parameters
         * @param options.ascending - If `true`, the result will be in ascending order
         * @param options.nullsFirst - If `true`, `null`s appear first. If `false`,
         * `null`s appear last.
         * @param options.referencedTable - Set this to order a referenced table by
         * its columns
         * @param options.foreignTable - Deprecated, use `options.referencedTable`
         * instead
         */
        order(column, { ascending = true, nullsFirst, foreignTable, referencedTable = foreignTable } = {}) {
          const key = referencedTable ? `${referencedTable}.order` : "order";
          const existingOrder = this.url.searchParams.get(key);
          this.url.searchParams.set(key, `${existingOrder ? `${existingOrder},` : ""}${column}.${ascending ? "asc" : "desc"}${nullsFirst === void 0 ? "" : nullsFirst ? ".nullsfirst" : ".nullslast"}`);
          return this;
        }
        /**
         * Limit the query result by `count`.
         *
         * @param count - The maximum number of rows to return
         * @param options - Named parameters
         * @param options.referencedTable - Set this to limit rows of referenced
         * tables instead of the parent table
         * @param options.foreignTable - Deprecated, use `options.referencedTable`
         * instead
         */
        limit(count, { foreignTable, referencedTable = foreignTable } = {}) {
          const key = typeof referencedTable === "undefined" ? "limit" : `${referencedTable}.limit`;
          this.url.searchParams.set(key, `${count}`);
          return this;
        }
        /**
         * Limit the query result by starting at an offset `from` and ending at the offset `to`.
         * Only records within this range are returned.
         * This respects the query order and if there is no order clause the range could behave unexpectedly.
         * The `from` and `to` values are 0-based and inclusive: `range(1, 3)` will include the second, third
         * and fourth rows of the query.
         *
         * @param from - The starting index from which to limit the result
         * @param to - The last index to which to limit the result
         * @param options - Named parameters
         * @param options.referencedTable - Set this to limit rows of referenced
         * tables instead of the parent table
         * @param options.foreignTable - Deprecated, use `options.referencedTable`
         * instead
         */
        range(from, to, { foreignTable, referencedTable = foreignTable } = {}) {
          const keyOffset = typeof referencedTable === "undefined" ? "offset" : `${referencedTable}.offset`;
          const keyLimit = typeof referencedTable === "undefined" ? "limit" : `${referencedTable}.limit`;
          this.url.searchParams.set(keyOffset, `${from}`);
          this.url.searchParams.set(keyLimit, `${to - from + 1}`);
          return this;
        }
        /**
         * Set the AbortSignal for the fetch request.
         *
         * @param signal - The AbortSignal to use for the fetch request
         */
        abortSignal(signal) {
          this.signal = signal;
          return this;
        }
        /**
         * Return `data` as a single object instead of an array of objects.
         *
         * Query result must be one row (e.g. using `.limit(1)`), otherwise this
         * returns an error.
         */
        single() {
          this.headers.set("Accept", "application/vnd.pgrst.object+json");
          return this;
        }
        /**
         * Return `data` as a single object instead of an array of objects.
         *
         * Query result must be zero or one row (e.g. using `.limit(1)`), otherwise
         * this returns an error.
         */
        maybeSingle() {
          if (this.method === "GET") {
            this.headers.set("Accept", "application/json");
          } else {
            this.headers.set("Accept", "application/vnd.pgrst.object+json");
          }
          this.isMaybeSingle = true;
          return this;
        }
        /**
         * Return `data` as a string in CSV format.
         */
        csv() {
          this.headers.set("Accept", "text/csv");
          return this;
        }
        /**
         * Return `data` as an object in [GeoJSON](https://geojson.org) format.
         */
        geojson() {
          this.headers.set("Accept", "application/geo+json");
          return this;
        }
        /**
         * Return `data` as the EXPLAIN plan for the query.
         *
         * You need to enable the
         * [db_plan_enabled](https://supabase.com/docs/guides/database/debugging-performance#enabling-explain)
         * setting before using this method.
         *
         * @param options - Named parameters
         *
         * @param options.analyze - If `true`, the query will be executed and the
         * actual run time will be returned
         *
         * @param options.verbose - If `true`, the query identifier will be returned
         * and `data` will include the output columns of the query
         *
         * @param options.settings - If `true`, include information on configuration
         * parameters that affect query planning
         *
         * @param options.buffers - If `true`, include information on buffer usage
         *
         * @param options.wal - If `true`, include information on WAL record generation
         *
         * @param options.format - The format of the output, can be `"text"` (default)
         * or `"json"`
         */
        explain({ analyze = false, verbose = false, settings = false, buffers = false, wal = false, format = "text" } = {}) {
          var _a;
          const options = [
            analyze ? "analyze" : null,
            verbose ? "verbose" : null,
            settings ? "settings" : null,
            buffers ? "buffers" : null,
            wal ? "wal" : null
          ].filter(Boolean).join("|");
          const forMediatype = (_a = this.headers.get("Accept")) !== null && _a !== void 0 ? _a : "application/json";
          this.headers.set("Accept", `application/vnd.pgrst.plan+${format}; for="${forMediatype}"; options=${options};`);
          if (format === "json") {
            return this;
          } else {
            return this;
          }
        }
        /**
         * Rollback the query.
         *
         * `data` will still be returned, but the query is not committed.
         */
        rollback() {
          this.headers.append("Prefer", "tx=rollback");
          return this;
        }
        /**
         * Override the type of the returned `data`.
         *
         * @typeParam NewResult - The new result type to override with
         * @deprecated Use overrideTypes<yourType, { merge: false }>() method at the end of your call chain instead
         */
        returns() {
          return this;
        }
        /**
         * Set the maximum number of rows that can be affected by the query.
         * Only available in PostgREST v13+ and only works with PATCH and DELETE methods.
         *
         * @param value - The maximum number of rows that can be affected
         */
        maxAffected(value) {
          this.headers.append("Prefer", "handling=strict");
          this.headers.append("Prefer", `max-affected=${value}`);
          return this;
        }
      };
      exports.default = PostgrestTransformBuilder2;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestFilterBuilder.js
  var require_PostgrestFilterBuilder = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestFilterBuilder.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var PostgrestTransformBuilder_1 = __importDefault(require_PostgrestTransformBuilder());
      var PostgrestFilterBuilder2 = class extends PostgrestTransformBuilder_1.default {
        /**
         * Match only rows where `column` is equal to `value`.
         *
         * To check if the value of `column` is NULL, you should use `.is()` instead.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        eq(column, value) {
          this.url.searchParams.append(column, `eq.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` is not equal to `value`.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        neq(column, value) {
          this.url.searchParams.append(column, `neq.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` is greater than `value`.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        gt(column, value) {
          this.url.searchParams.append(column, `gt.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` is greater than or equal to `value`.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        gte(column, value) {
          this.url.searchParams.append(column, `gte.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` is less than `value`.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        lt(column, value) {
          this.url.searchParams.append(column, `lt.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` is less than or equal to `value`.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        lte(column, value) {
          this.url.searchParams.append(column, `lte.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` matches `pattern` case-sensitively.
         *
         * @param column - The column to filter on
         * @param pattern - The pattern to match with
         */
        like(column, pattern) {
          this.url.searchParams.append(column, `like.${pattern}`);
          return this;
        }
        /**
         * Match only rows where `column` matches all of `patterns` case-sensitively.
         *
         * @param column - The column to filter on
         * @param patterns - The patterns to match with
         */
        likeAllOf(column, patterns) {
          this.url.searchParams.append(column, `like(all).{${patterns.join(",")}}`);
          return this;
        }
        /**
         * Match only rows where `column` matches any of `patterns` case-sensitively.
         *
         * @param column - The column to filter on
         * @param patterns - The patterns to match with
         */
        likeAnyOf(column, patterns) {
          this.url.searchParams.append(column, `like(any).{${patterns.join(",")}}`);
          return this;
        }
        /**
         * Match only rows where `column` matches `pattern` case-insensitively.
         *
         * @param column - The column to filter on
         * @param pattern - The pattern to match with
         */
        ilike(column, pattern) {
          this.url.searchParams.append(column, `ilike.${pattern}`);
          return this;
        }
        /**
         * Match only rows where `column` matches all of `patterns` case-insensitively.
         *
         * @param column - The column to filter on
         * @param patterns - The patterns to match with
         */
        ilikeAllOf(column, patterns) {
          this.url.searchParams.append(column, `ilike(all).{${patterns.join(",")}}`);
          return this;
        }
        /**
         * Match only rows where `column` matches any of `patterns` case-insensitively.
         *
         * @param column - The column to filter on
         * @param patterns - The patterns to match with
         */
        ilikeAnyOf(column, patterns) {
          this.url.searchParams.append(column, `ilike(any).{${patterns.join(",")}}`);
          return this;
        }
        /**
         * Match only rows where `column` IS `value`.
         *
         * For non-boolean columns, this is only relevant for checking if the value of
         * `column` is NULL by setting `value` to `null`.
         *
         * For boolean columns, you can also set `value` to `true` or `false` and it
         * will behave the same way as `.eq()`.
         *
         * @param column - The column to filter on
         * @param value - The value to filter with
         */
        is(column, value) {
          this.url.searchParams.append(column, `is.${value}`);
          return this;
        }
        /**
         * Match only rows where `column` is included in the `values` array.
         *
         * @param column - The column to filter on
         * @param values - The values array to filter with
         */
        in(column, values) {
          const cleanedValues = Array.from(new Set(values)).map((s) => {
            if (typeof s === "string" && new RegExp("[,()]").test(s))
              return `"${s}"`;
            else
              return `${s}`;
          }).join(",");
          this.url.searchParams.append(column, `in.(${cleanedValues})`);
          return this;
        }
        /**
         * Only relevant for jsonb, array, and range columns. Match only rows where
         * `column` contains every element appearing in `value`.
         *
         * @param column - The jsonb, array, or range column to filter on
         * @param value - The jsonb, array, or range value to filter with
         */
        contains(column, value) {
          if (typeof value === "string") {
            this.url.searchParams.append(column, `cs.${value}`);
          } else if (Array.isArray(value)) {
            this.url.searchParams.append(column, `cs.{${value.join(",")}}`);
          } else {
            this.url.searchParams.append(column, `cs.${JSON.stringify(value)}`);
          }
          return this;
        }
        /**
         * Only relevant for jsonb, array, and range columns. Match only rows where
         * every element appearing in `column` is contained by `value`.
         *
         * @param column - The jsonb, array, or range column to filter on
         * @param value - The jsonb, array, or range value to filter with
         */
        containedBy(column, value) {
          if (typeof value === "string") {
            this.url.searchParams.append(column, `cd.${value}`);
          } else if (Array.isArray(value)) {
            this.url.searchParams.append(column, `cd.{${value.join(",")}}`);
          } else {
            this.url.searchParams.append(column, `cd.${JSON.stringify(value)}`);
          }
          return this;
        }
        /**
         * Only relevant for range columns. Match only rows where every element in
         * `column` is greater than any element in `range`.
         *
         * @param column - The range column to filter on
         * @param range - The range to filter with
         */
        rangeGt(column, range) {
          this.url.searchParams.append(column, `sr.${range}`);
          return this;
        }
        /**
         * Only relevant for range columns. Match only rows where every element in
         * `column` is either contained in `range` or greater than any element in
         * `range`.
         *
         * @param column - The range column to filter on
         * @param range - The range to filter with
         */
        rangeGte(column, range) {
          this.url.searchParams.append(column, `nxl.${range}`);
          return this;
        }
        /**
         * Only relevant for range columns. Match only rows where every element in
         * `column` is less than any element in `range`.
         *
         * @param column - The range column to filter on
         * @param range - The range to filter with
         */
        rangeLt(column, range) {
          this.url.searchParams.append(column, `sl.${range}`);
          return this;
        }
        /**
         * Only relevant for range columns. Match only rows where every element in
         * `column` is either contained in `range` or less than any element in
         * `range`.
         *
         * @param column - The range column to filter on
         * @param range - The range to filter with
         */
        rangeLte(column, range) {
          this.url.searchParams.append(column, `nxr.${range}`);
          return this;
        }
        /**
         * Only relevant for range columns. Match only rows where `column` is
         * mutually exclusive to `range` and there can be no element between the two
         * ranges.
         *
         * @param column - The range column to filter on
         * @param range - The range to filter with
         */
        rangeAdjacent(column, range) {
          this.url.searchParams.append(column, `adj.${range}`);
          return this;
        }
        /**
         * Only relevant for array and range columns. Match only rows where
         * `column` and `value` have an element in common.
         *
         * @param column - The array or range column to filter on
         * @param value - The array or range value to filter with
         */
        overlaps(column, value) {
          if (typeof value === "string") {
            this.url.searchParams.append(column, `ov.${value}`);
          } else {
            this.url.searchParams.append(column, `ov.{${value.join(",")}}`);
          }
          return this;
        }
        /**
         * Only relevant for text and tsvector columns. Match only rows where
         * `column` matches the query string in `query`.
         *
         * @param column - The text or tsvector column to filter on
         * @param query - The query text to match with
         * @param options - Named parameters
         * @param options.config - The text search configuration to use
         * @param options.type - Change how the `query` text is interpreted
         */
        textSearch(column, query, { config, type } = {}) {
          let typePart = "";
          if (type === "plain") {
            typePart = "pl";
          } else if (type === "phrase") {
            typePart = "ph";
          } else if (type === "websearch") {
            typePart = "w";
          }
          const configPart = config === void 0 ? "" : `(${config})`;
          this.url.searchParams.append(column, `${typePart}fts${configPart}.${query}`);
          return this;
        }
        /**
         * Match only rows where each column in `query` keys is equal to its
         * associated value. Shorthand for multiple `.eq()`s.
         *
         * @param query - The object to filter with, with column names as keys mapped
         * to their filter values
         */
        match(query) {
          Object.entries(query).forEach(([column, value]) => {
            this.url.searchParams.append(column, `eq.${value}`);
          });
          return this;
        }
        /**
         * Match only rows which doesn't satisfy the filter.
         *
         * Unlike most filters, `opearator` and `value` are used as-is and need to
         * follow [PostgREST
         * syntax](https://postgrest.org/en/stable/api.html#operators). You also need
         * to make sure they are properly sanitized.
         *
         * @param column - The column to filter on
         * @param operator - The operator to be negated to filter with, following
         * PostgREST syntax
         * @param value - The value to filter with, following PostgREST syntax
         */
        not(column, operator, value) {
          this.url.searchParams.append(column, `not.${operator}.${value}`);
          return this;
        }
        /**
         * Match only rows which satisfy at least one of the filters.
         *
         * Unlike most filters, `filters` is used as-is and needs to follow [PostgREST
         * syntax](https://postgrest.org/en/stable/api.html#operators). You also need
         * to make sure it's properly sanitized.
         *
         * It's currently not possible to do an `.or()` filter across multiple tables.
         *
         * @param filters - The filters to use, following PostgREST syntax
         * @param options - Named parameters
         * @param options.referencedTable - Set this to filter on referenced tables
         * instead of the parent table
         * @param options.foreignTable - Deprecated, use `referencedTable` instead
         */
        or(filters, { foreignTable, referencedTable = foreignTable } = {}) {
          const key = referencedTable ? `${referencedTable}.or` : "or";
          this.url.searchParams.append(key, `(${filters})`);
          return this;
        }
        /**
         * Match only rows which satisfy the filter. This is an escape hatch - you
         * should use the specific filter methods wherever possible.
         *
         * Unlike most filters, `opearator` and `value` are used as-is and need to
         * follow [PostgREST
         * syntax](https://postgrest.org/en/stable/api.html#operators). You also need
         * to make sure they are properly sanitized.
         *
         * @param column - The column to filter on
         * @param operator - The operator to filter with, following PostgREST syntax
         * @param value - The value to filter with, following PostgREST syntax
         */
        filter(column, operator, value) {
          this.url.searchParams.append(column, `${operator}.${value}`);
          return this;
        }
      };
      exports.default = PostgrestFilterBuilder2;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestQueryBuilder.js
  var require_PostgrestQueryBuilder = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestQueryBuilder.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var PostgrestFilterBuilder_1 = __importDefault(require_PostgrestFilterBuilder());
      var PostgrestQueryBuilder2 = class {
        constructor(url, { headers = {}, schema, fetch: fetch3 }) {
          this.url = url;
          this.headers = new Headers(headers);
          this.schema = schema;
          this.fetch = fetch3;
        }
        /**
         * Perform a SELECT query on the table or view.
         *
         * @param columns - The columns to retrieve, separated by commas. Columns can be renamed when returned with `customName:columnName`
         *
         * @param options - Named parameters
         *
         * @param options.head - When set to `true`, `data` will not be returned.
         * Useful if you only need the count.
         *
         * @param options.count - Count algorithm to use to count rows in the table or view.
         *
         * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
         * hood.
         *
         * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
         * statistics under the hood.
         *
         * `"estimated"`: Uses exact count for low numbers and planned count for high
         * numbers.
         */
        select(columns, { head: head2 = false, count } = {}) {
          const method = head2 ? "HEAD" : "GET";
          let quoted = false;
          const cleanedColumns = (columns !== null && columns !== void 0 ? columns : "*").split("").map((c) => {
            if (/\s/.test(c) && !quoted) {
              return "";
            }
            if (c === '"') {
              quoted = !quoted;
            }
            return c;
          }).join("");
          this.url.searchParams.set("select", cleanedColumns);
          if (count) {
            this.headers.append("Prefer", `count=${count}`);
          }
          return new PostgrestFilterBuilder_1.default({
            method,
            url: this.url,
            headers: this.headers,
            schema: this.schema,
            fetch: this.fetch
          });
        }
        /**
         * Perform an INSERT into the table or view.
         *
         * By default, inserted rows are not returned. To return it, chain the call
         * with `.select()`.
         *
         * @param values - The values to insert. Pass an object to insert a single row
         * or an array to insert multiple rows.
         *
         * @param options - Named parameters
         *
         * @param options.count - Count algorithm to use to count inserted rows.
         *
         * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
         * hood.
         *
         * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
         * statistics under the hood.
         *
         * `"estimated"`: Uses exact count for low numbers and planned count for high
         * numbers.
         *
         * @param options.defaultToNull - Make missing fields default to `null`.
         * Otherwise, use the default value for the column. Only applies for bulk
         * inserts.
         */
        insert(values, { count, defaultToNull = true } = {}) {
          var _a;
          const method = "POST";
          if (count) {
            this.headers.append("Prefer", `count=${count}`);
          }
          if (!defaultToNull) {
            this.headers.append("Prefer", `missing=default`);
          }
          if (Array.isArray(values)) {
            const columns = values.reduce((acc, x) => acc.concat(Object.keys(x)), []);
            if (columns.length > 0) {
              const uniqueColumns = [...new Set(columns)].map((column) => `"${column}"`);
              this.url.searchParams.set("columns", uniqueColumns.join(","));
            }
          }
          return new PostgrestFilterBuilder_1.default({
            method,
            url: this.url,
            headers: this.headers,
            schema: this.schema,
            body: values,
            fetch: (_a = this.fetch) !== null && _a !== void 0 ? _a : fetch
          });
        }
        /**
         * Perform an UPSERT on the table or view. Depending on the column(s) passed
         * to `onConflict`, `.upsert()` allows you to perform the equivalent of
         * `.insert()` if a row with the corresponding `onConflict` columns doesn't
         * exist, or if it does exist, perform an alternative action depending on
         * `ignoreDuplicates`.
         *
         * By default, upserted rows are not returned. To return it, chain the call
         * with `.select()`.
         *
         * @param values - The values to upsert with. Pass an object to upsert a
         * single row or an array to upsert multiple rows.
         *
         * @param options - Named parameters
         *
         * @param options.onConflict - Comma-separated UNIQUE column(s) to specify how
         * duplicate rows are determined. Two rows are duplicates if all the
         * `onConflict` columns are equal.
         *
         * @param options.ignoreDuplicates - If `true`, duplicate rows are ignored. If
         * `false`, duplicate rows are merged with existing rows.
         *
         * @param options.count - Count algorithm to use to count upserted rows.
         *
         * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
         * hood.
         *
         * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
         * statistics under the hood.
         *
         * `"estimated"`: Uses exact count for low numbers and planned count for high
         * numbers.
         *
         * @param options.defaultToNull - Make missing fields default to `null`.
         * Otherwise, use the default value for the column. This only applies when
         * inserting new rows, not when merging with existing rows under
         * `ignoreDuplicates: false`. This also only applies when doing bulk upserts.
         */
        upsert(values, { onConflict, ignoreDuplicates = false, count, defaultToNull = true } = {}) {
          var _a;
          const method = "POST";
          this.headers.append("Prefer", `resolution=${ignoreDuplicates ? "ignore" : "merge"}-duplicates`);
          if (onConflict !== void 0)
            this.url.searchParams.set("on_conflict", onConflict);
          if (count) {
            this.headers.append("Prefer", `count=${count}`);
          }
          if (!defaultToNull) {
            this.headers.append("Prefer", "missing=default");
          }
          if (Array.isArray(values)) {
            const columns = values.reduce((acc, x) => acc.concat(Object.keys(x)), []);
            if (columns.length > 0) {
              const uniqueColumns = [...new Set(columns)].map((column) => `"${column}"`);
              this.url.searchParams.set("columns", uniqueColumns.join(","));
            }
          }
          return new PostgrestFilterBuilder_1.default({
            method,
            url: this.url,
            headers: this.headers,
            schema: this.schema,
            body: values,
            fetch: (_a = this.fetch) !== null && _a !== void 0 ? _a : fetch
          });
        }
        /**
         * Perform an UPDATE on the table or view.
         *
         * By default, updated rows are not returned. To return it, chain the call
         * with `.select()` after filters.
         *
         * @param values - The values to update with
         *
         * @param options - Named parameters
         *
         * @param options.count - Count algorithm to use to count updated rows.
         *
         * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
         * hood.
         *
         * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
         * statistics under the hood.
         *
         * `"estimated"`: Uses exact count for low numbers and planned count for high
         * numbers.
         */
        update(values, { count } = {}) {
          var _a;
          const method = "PATCH";
          if (count) {
            this.headers.append("Prefer", `count=${count}`);
          }
          return new PostgrestFilterBuilder_1.default({
            method,
            url: this.url,
            headers: this.headers,
            schema: this.schema,
            body: values,
            fetch: (_a = this.fetch) !== null && _a !== void 0 ? _a : fetch
          });
        }
        /**
         * Perform a DELETE on the table or view.
         *
         * By default, deleted rows are not returned. To return it, chain the call
         * with `.select()` after filters.
         *
         * @param options - Named parameters
         *
         * @param options.count - Count algorithm to use to count deleted rows.
         *
         * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
         * hood.
         *
         * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
         * statistics under the hood.
         *
         * `"estimated"`: Uses exact count for low numbers and planned count for high
         * numbers.
         */
        delete({ count } = {}) {
          var _a;
          const method = "DELETE";
          if (count) {
            this.headers.append("Prefer", `count=${count}`);
          }
          return new PostgrestFilterBuilder_1.default({
            method,
            url: this.url,
            headers: this.headers,
            schema: this.schema,
            fetch: (_a = this.fetch) !== null && _a !== void 0 ? _a : fetch
          });
        }
      };
      exports.default = PostgrestQueryBuilder2;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestClient.js
  var require_PostgrestClient = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/PostgrestClient.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var PostgrestQueryBuilder_1 = __importDefault(require_PostgrestQueryBuilder());
      var PostgrestFilterBuilder_1 = __importDefault(require_PostgrestFilterBuilder());
      var PostgrestClient2 = class _PostgrestClient {
        // TODO: Add back shouldThrowOnError once we figure out the typings
        /**
         * Creates a PostgREST client.
         *
         * @param url - URL of the PostgREST endpoint
         * @param options - Named parameters
         * @param options.headers - Custom headers
         * @param options.schema - Postgres schema to switch to
         * @param options.fetch - Custom fetch
         */
        constructor(url, { headers = {}, schema, fetch: fetch3 } = {}) {
          this.url = url;
          this.headers = new Headers(headers);
          this.schemaName = schema;
          this.fetch = fetch3;
        }
        /**
         * Perform a query on a table or a view.
         *
         * @param relation - The table or view name to query
         */
        from(relation) {
          const url = new URL(`${this.url}/${relation}`);
          return new PostgrestQueryBuilder_1.default(url, {
            headers: new Headers(this.headers),
            schema: this.schemaName,
            fetch: this.fetch
          });
        }
        /**
         * Select a schema to query or perform an function (rpc) call.
         *
         * The schema needs to be on the list of exposed schemas inside Supabase.
         *
         * @param schema - The schema to query
         */
        schema(schema) {
          return new _PostgrestClient(this.url, {
            headers: this.headers,
            schema,
            fetch: this.fetch
          });
        }
        /**
         * Perform a function call.
         *
         * @param fn - The function name to call
         * @param args - The arguments to pass to the function call
         * @param options - Named parameters
         * @param options.head - When set to `true`, `data` will not be returned.
         * Useful if you only need the count.
         * @param options.get - When set to `true`, the function will be called with
         * read-only access mode.
         * @param options.count - Count algorithm to use to count rows returned by the
         * function. Only applicable for [set-returning
         * functions](https://www.postgresql.org/docs/current/functions-srf.html).
         *
         * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
         * hood.
         *
         * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
         * statistics under the hood.
         *
         * `"estimated"`: Uses exact count for low numbers and planned count for high
         * numbers.
         */
        rpc(fn, args = {}, { head: head2 = false, get: get2 = false, count } = {}) {
          var _a;
          let method;
          const url = new URL(`${this.url}/rpc/${fn}`);
          let body;
          if (head2 || get2) {
            method = head2 ? "HEAD" : "GET";
            Object.entries(args).filter(([_, value]) => value !== void 0).map(([name, value]) => [name, Array.isArray(value) ? `{${value.join(",")}}` : `${value}`]).forEach(([name, value]) => {
              url.searchParams.append(name, value);
            });
          } else {
            method = "POST";
            body = args;
          }
          const headers = new Headers(this.headers);
          if (count) {
            headers.set("Prefer", `count=${count}`);
          }
          return new PostgrestFilterBuilder_1.default({
            method,
            url,
            headers,
            schema: this.schemaName,
            body,
            fetch: (_a = this.fetch) !== null && _a !== void 0 ? _a : fetch
          });
        }
      };
      exports.default = PostgrestClient2;
    }
  });

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/index.js
  var require_cjs = __commonJS({
    "node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/cjs/index.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.PostgrestError = exports.PostgrestBuilder = exports.PostgrestTransformBuilder = exports.PostgrestFilterBuilder = exports.PostgrestQueryBuilder = exports.PostgrestClient = void 0;
      var PostgrestClient_1 = __importDefault(require_PostgrestClient());
      exports.PostgrestClient = PostgrestClient_1.default;
      var PostgrestQueryBuilder_1 = __importDefault(require_PostgrestQueryBuilder());
      exports.PostgrestQueryBuilder = PostgrestQueryBuilder_1.default;
      var PostgrestFilterBuilder_1 = __importDefault(require_PostgrestFilterBuilder());
      exports.PostgrestFilterBuilder = PostgrestFilterBuilder_1.default;
      var PostgrestTransformBuilder_1 = __importDefault(require_PostgrestTransformBuilder());
      exports.PostgrestTransformBuilder = PostgrestTransformBuilder_1.default;
      var PostgrestBuilder_1 = __importDefault(require_PostgrestBuilder());
      exports.PostgrestBuilder = PostgrestBuilder_1.default;
      var PostgrestError_1 = __importDefault(require_PostgrestError());
      exports.PostgrestError = PostgrestError_1.default;
      exports.default = {
        PostgrestClient: PostgrestClient_1.default,
        PostgrestQueryBuilder: PostgrestQueryBuilder_1.default,
        PostgrestFilterBuilder: PostgrestFilterBuilder_1.default,
        PostgrestTransformBuilder: PostgrestTransformBuilder_1.default,
        PostgrestBuilder: PostgrestBuilder_1.default,
        PostgrestError: PostgrestError_1.default
      };
    }
  });

  // web/tutorial_video.js
  var root = document.createElement("div");
  root.className = "tutorial-video-overlay";
  root.hidden = true;
  root.innerHTML = '<section class="tutorial-video-dialog" role="dialog" aria-modal="true" aria-labelledby="tutorial-title"><header><div><span class="tutorial-video-kicker">\u4E00\u8D77\u5B78\u6703\u73A9</span><h2 id="tutorial-title">\u5F71\u7247\u6559\u5B78</h2></div><button class="tutorial-video-close" type="button" aria-label="\u95DC\u9589\u5F71\u7247">\u2715</button></header><nav aria-label="\u6559\u5B78\u5F71\u7247"><button type="button" data-mode="game1">\u904A\u6232 1\u3000\u9632\u5B88\u6230</button><button type="button" data-mode="game2">\u904A\u6232 2\u3000\u653B\u9632\u6230</button></nav><video controls playsinline preload="metadata" aria-label="\u5BE6\u6A5F\u64CD\u4F5C\u6559\u5B78\u5F71\u7247"></video><p class="tutorial-video-note">Google \u5E33\u865F\u767B\u5165\u5F8C\u5BE6\u9304\uFF0C\u5F9E\u5EFA\u7ACB\u623F\u9593\u958B\u59CB\u3002\u4EE5\u672C\u6A5F\u539F\u578B\u8207\u6A5F\u5668\u4EBA\u793A\u7BC4\uFF0C\u4EE5\u7AE0\u7BC0\u526A\u8F2F\u5448\u73FE\u64CD\u4F5C\uFF0C\u9644\u4E2D\u6587\u5B57\u5E55\uFF0C\u7121\u65C1\u767D\u6216\u9304\u88FD\u97F3\u8ECC\u3002\u53EF\u66AB\u505C\u3001\u62D6\u66F3\u6216\u5168\u87A2\u5E55\u89C0\u770B\u3002</p><p class="tutorial-video-error" role="status"></p></section>';
  document.body.append(root);
  var video = root.querySelector("video");
  var close = root.querySelector(".tutorial-video-close");
  var buttons = [...root.querySelectorAll("[data-mode]")];
  var error = root.querySelector(".tutorial-video-error");
  var selected = "";
  function choose(mode2) {
    if (!["game1", "game2"].includes(mode2)) return;
    selected = mode2;
    error.textContent = "";
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode2)));
    video.src = `tutorial_media/${mode2}.mp4?v=google-20261116`;
    video.load();
    video.play().catch(() => {
      error.textContent = "\u8ACB\u6309\u64AD\u653E\u9375\u958B\u59CB\u89C0\u770B\u3002";
    });
  }
  function dismiss() {
    video.pause();
    video.removeAttribute("src");
    video.load();
    root.hidden = true;
    document.getElementById("canvas")?.focus();
  }
  buttons.forEach((b) => b.addEventListener("click", () => choose(b.dataset.mode)));
  close.addEventListener("click", dismiss);
  root.addEventListener("click", (e) => {
    if (e.target === root) dismiss();
  });
  root.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      dismiss();
    }
  });
  video.addEventListener("error", () => {
    if (!root.hidden && selected) error.textContent = "\u5F71\u7247\u7121\u6CD5\u8F09\u5165\uFF0C\u8ACB\u91CD\u65B0\u6574\u7406\u5F8C\u518D\u8A66\u3002";
  });
  window.ZideVideo = { open(mode2) {
    root.hidden = false;
    choose(mode2);
    close.focus();
  }, close: dismiss };

  // data/card_rules.json
  var card_rules_default = {
    version: "2026-10-09",
    review: {
      method: "\u9010\u5F35\u76EE\u8996\u6838\u5C0D\u539F\u59CB\u5361\u9762\uFF08\u975E OCR \u898F\u5247\u532F\u5165\uFF09",
      date: "2026-10-09",
      scope: "45 \u5F35\u4E8B\u4EF6\u4E4B\u5340\u57DF\u3001\u5206\u6578\u3001\u653B\u9632\u9700\u6C42\uFF0C24 \u5F35\u6280\u8853\u5361\u540D\u7A31\uFF1B\u91CD\u8907\u624B\u6CD5\u4FDD\u7559\u5F35\u6578\u3002\u7279\u6B8A\u5361\u6548\u679C\u672A\u6838\u5C0D\u3002",
      contact_sheets: "qa/rules_20261009"
    },
    root_policy: "one_missing_defense_per_root_game1_only",
    technical: {
      defense_001: {
        label: "\u6B0A\u9650\u63A7\u7BA1",
        kind: "defense",
        source_sha256: "d631dbc0984872c7678f6a9e1b4512b88b09c33a2fdd344bf6eef13af2baa09f",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=14",
        previous_source_sha256: "d9ef8251c86b0729d27f1f71cc5f5d6a50a73fdce5501b24b9fb46e87e1cea75"
      },
      defense_002: {
        label: "\u7DB2\u8DEF\u76E3\u63A7",
        kind: "defense",
        source_sha256: "e74abc03e88c66bd5591975344696c638dc5771c613e0972b7b10d8fad2e0117",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=13",
        previous_source_sha256: "36c77a437d035bec1ca77fa3aaadae0dab6136412c6fd34e2e2511e36d05e75e"
      },
      defense_003: {
        label: "\u7DB2\u6BB5\u9694\u96E2",
        kind: "defense",
        source_sha256: "26747a987805bc2edc3e3ec69b701ffe9a2994e2422cc3b1dcb72b707d6e6789",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=11",
        previous_source_sha256: "ffa527de24b0f5c09e07ede153835d684b9d6a9b7f6fbe92072f384c37bc5840"
      },
      defense_004: {
        label: "\u8CC7\u6599\u52A0\u5BC6",
        kind: "defense",
        source_sha256: "b2adb19408ec9a7415c1de82ace73e7f0e17bff67ddb5bd2114ced3492350b34",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=10",
        previous_source_sha256: "8b046d1196b4efdbfc302d2177e7723dff7cb6be3be5430ea2f815c408058cb1"
      },
      defense_005: {
        label: "\u5099\u4EFD\u5FA9\u539F",
        kind: "defense",
        source_sha256: "2e9a862c544ff6a1ea09e054b26560870cec9ac0cd254ca7a3562c15f8186687",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=9",
        previous_source_sha256: "26578a02b185149331c4736b5c3ce54b46c2c51cb192ffe66818a066cf65f89a"
      },
      defense_006: {
        label: "\u7279\u6B0A\u7BA1\u7406",
        kind: "defense",
        source_sha256: "9cd956a0dc3e1618af90a20f498bc077497d7496b9f19146fd7808b755c4ef39",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=8",
        previous_source_sha256: "8354f5804b5c40b26a47181c6dee0e70d96dc08c28f84ccca7f5cb5a90c0688e"
      },
      defense_007: {
        label: "\u5A01\u8105\u5075\u6E2C",
        kind: "defense",
        source_sha256: "2fdf85ebb1cbe16000ec8b8697042435970f8d1895dee464243a4f02ca1c12d1",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=7",
        previous_source_sha256: "416eefe97e5eca24c67f49e9b3f2c593edd0ce7fbaa9ed29ab2fe842aa73e9ca"
      },
      defense_008: {
        label: "\u9632\u706B\u7246",
        kind: "defense",
        source_sha256: "b4d83e5c9bfb54365b5a03d4839b48b98f79ebff8b1ff1e2b354a1cff8dabeba",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=6",
        previous_source_sha256: "eb9251ce63fbb2495c6225048a42aeb927fccf732423d34732a2db7aee93c835"
      },
      defense_009: {
        label: "\u8EAB\u5206\u9A57\u8B49",
        kind: "defense",
        source_sha256: "863935f27b7641cd81768ebdb5ccf76a2f1cc22b4acb7fcd964f07873773d446",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=5",
        previous_source_sha256: "03f73a10ef9456291a0bd6745d3c4c65ed97f5f02e782307d89bd05d46133b6b"
      },
      defense_010: {
        label: "\u7CFB\u7D71\u66F4\u65B0",
        kind: "defense",
        source_sha256: "3fc345229be42047189c69f6483e10409140832cd6e33d877c6928d15349de33",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=4",
        previous_source_sha256: "8d2f04cffc489a686b9ce57a100b20abbc34d77ca810499019a68f7e239422c6"
      },
      defense_011: {
        label: "Token\u4FDD\u8B77",
        kind: "defense",
        source_sha256: "a1338aeab5b4b8f2f38db44640c081cff02f00259a35e97969767cb23e50a814",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=3",
        previous_source_sha256: "bf0342db14ab684f986399a6285acc370b5e03eb535b3490e3d9fb7dad25c889"
      },
      defense_012: {
        label: "EDR\u9632\u8B77",
        kind: "defense",
        source_sha256: "ce9742be26c0426674800f3b32257e4f3072d56549f9f430ebd91825e047145e",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u9632\u5B88_70x120mm.pdf#page=2",
        previous_source_sha256: "cd91b003e449fc9bd475e8d8165dcffcec0122582495508b4766e48fc53dc4c5"
      },
      attack_001: {
        label: "\u672A\u6388\u6B0A\u5B58\u53D6",
        kind: "attack",
        source_sha256: "1e0463c887dda050351d7103125d5a6b7f857283aca7063d1ca570beae555892",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=3",
        previous_source_sha256: "4b5ba620641aa21fd1a38fee1ae294d7d2f5f78bccf4a7c3829ae0fbe1268d0c"
      },
      attack_002: {
        label: "DDoS\u653B\u64CA",
        kind: "attack",
        source_sha256: "472aefcdbdef6a86267a35472bba410538cfbca0a5ce678d03bfe3c94b2024c3",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=2",
        previous_source_sha256: "3188f89522a946912e2ed7c2bbee01826371864fdb3d85c78d4a90fa1eddc113"
      },
      attack_003: {
        label: "\u6A6B\u5411\u79FB\u52D5",
        kind: "attack",
        source_sha256: "616be1799f7ba3731e2a1d769e7181d907560cb867441c2c294875a0b9ece213",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=13",
        previous_source_sha256: "591eb3609d355ccde5f7dc443a403da526e204b572295302cf1147ced90279b6"
      },
      attack_004: {
        label: "\u6191\u8B49\u653B\u64CA",
        kind: "attack",
        source_sha256: "edc340ec390bc29b3f1e57242925ac74ee4a7487f62de895075db168072c3296",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=12",
        previous_source_sha256: "0b59f7196a0e8d84a87994ec9035af6ae0317b3805ada99e5032ccbe60091256"
      },
      attack_005: {
        label: "\u7DB2\u9801\u653B\u64CA",
        kind: "attack",
        source_sha256: "451535787e22974ad410b5c40cde24603520affb88e0f950367ad8ca24450fc6",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=11",
        previous_source_sha256: "cfa5ff43d284c543dd34d9cffa068168592449950eab19ce5939ff11ac5a0299"
      },
      attack_006: {
        label: "\u6F0F\u6D1E\u5229\u7528",
        kind: "attack",
        source_sha256: "c8bbc258cf117627e185b5c308e181ded85acf4a7389c444f47d3e1113b2b71a",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=10",
        previous_source_sha256: "d60ab19e42e015b9b8200a45625278671a7f2765a8d1baf1fc59dbe5ad998f4e"
      },
      attack_007: {
        label: "\u8CC7\u6599\u5916\u6D29",
        kind: "attack",
        source_sha256: "9e9f9d2042ae4670f348b5de892f08d97185485e976d545d73528d7ddedbdfcb",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=9",
        previous_source_sha256: "4fc058ea2933598ba59136e1c96421a19d72758ddcc836ffe2088c529c6f0695"
      },
      attack_008: {
        label: "\u60E1\u610F\u7A0B\u5F0F",
        kind: "attack",
        source_sha256: "846cf9a157feb982efc8ed510ae3b0a45551adce2dc3ca0ae0072ec3f4f50cdb",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=8",
        previous_source_sha256: "8363f795ff5c80c73b318c41781c127cdf0a7625bfb2537c8e05575713614e94"
      },
      attack_009: {
        label: "\u5E33\u865F\u52AB\u6301",
        kind: "attack",
        source_sha256: "094329033cde8152e4f4a26c835915244d9914af3ffc26f0db0d05b765733650",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=7",
        previous_source_sha256: "5e0d843e523380761f08432a3a1394aac597d4fdb56cbd106a9c47becc080b5c"
      },
      attack_010: {
        label: "\u52D2\u7D22\u8EDF\u9AD4",
        kind: "attack",
        source_sha256: "746e04d3883ea8796303d2c83f615d5c09f850460650b7f19c413a4d882ce950",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=6",
        previous_source_sha256: "248aa971dda26d473c2733d540643302975f7dc6e0ece3dc7f9d0319edfaa47c"
      },
      attack_011: {
        label: "\u793E\u4EA4\u5DE5\u7A0B",
        kind: "attack",
        source_sha256: "a05086c1fc5837313ddd00e2015c6f456aebce2a5ac17e7118f14bfb63da8646",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=5",
        previous_source_sha256: "32af1b10e9dd3958148cc698c29fe0db8b8c50199b213bee5d3c04ffee14adef"
      },
      attack_012: {
        label: "\u4F9B\u61C9\u93C8\u653B\u64CA",
        kind: "attack",
        source_sha256: "333c32b08c4b3dc1c360db85fd0674bc866b8da73cda88506e3fdbd673b7cce5",
        source_media: "source_archive/cards_20261014/\u6280\u8853\u5361_\u653B\u64CA_70x120mm.pdf#page=4",
        previous_source_sha256: "6c4c8f2976ae341d693ec6f1196d75ef44c24fca5ab693c9584c1e8046f8cad5"
      }
    },
    events: {
      event_001: {
        label: "Uber \u5167\u90E8\u7CFB\u7D71\u906D\u5165\u4FB5\u4E8B\u4EF6\uFF082022\uFF09",
        region: "user",
        score: 4,
        attack: [
          "attack_011",
          "attack_011",
          "attack_004",
          "attack_003"
        ],
        defense: [
          "defense_009",
          "defense_009",
          "defense_012",
          "defense_006"
        ],
        source_sha256: "83bb3bfbd9d65b39ec89cdc235f1f6d7bedefb26e941656d5c62d5b75942a0f3",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=2",
        previous_source_sha256: "6d1e7b01590cb7d010a675633d9df1c74b489926e2c93750241ab6dd78191b1d"
      },
      event_002: {
        label: "Stuxnet \u96E2\u5FC3\u6A5F\u7834\u58DE\u8207\u91DD\u5C0D\u6027\u653B\u64CA\u4E8B\u4EF6\uFF082010\uFF09",
        region: "device",
        score: 4,
        attack: [
          "attack_012",
          "attack_006",
          "attack_003",
          "attack_008"
        ],
        defense: [
          "defense_001",
          "defense_010",
          "defense_003",
          "defense_012"
        ],
        source_sha256: "96744f5a6e849c6100172f024346c004ee4bdca8cd445594a874ade72dd7f265",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=3",
        previous_source_sha256: "c1494096ad20d7b8750abd220cc82f01a22706c061137d861149be288a2f5a0d"
      },
      event_003: {
        label: "Equifax \u5927\u898F\u6A21\u6A5F\u654F\u8CC7\u6599\u5916\u6D29\u4E8B\u4EF6\uFF082017\uFF09",
        region: "data",
        score: 4,
        attack: [
          "attack_006",
          "attack_007",
          "attack_004",
          "attack_003"
        ],
        defense: [
          "defense_010",
          "defense_007",
          "defense_004",
          "defense_001"
        ],
        source_sha256: "e60686a98e2ce888401fff720a4c3dace6b8c69e14ca46b7f6a2fd1dc6a28397",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=4",
        previous_source_sha256: "a0ab6f1123f5301a8b569a165674aaad39f27e3eee192f67783e0a4a82c6f4af"
      },
      event_004: {
        label: "Log4Shell \u96F6\u65E5\u6F0F\u6D1E\u5EE3\u6CDB\u653B\u64CA\u4E8B\u4EF6\uFF082021\uFF09",
        region: "app",
        score: 4,
        attack: [
          "attack_012",
          "attack_006",
          "attack_008",
          "attack_003"
        ],
        defense: [
          "defense_001",
          "defense_008",
          "defense_010",
          "defense_007"
        ],
        source_sha256: "1ef21460b59f8a3fb1c3e769887482070599ab1f16099c26d0242c47948ea37b",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=5",
        previous_source_sha256: "926f818b9b4a4a4bcefca72d706a53c5adb2bc6fb87e9e6b1bd60278cf2019e9"
      },
      event_005: {
        label: "Dyn DNS \u5927\u898F\u6A21 DDoS \u653B\u64CA\u4E8B\u4EF6\uFF082016\uFF09",
        region: "network",
        score: 4,
        attack: [
          "attack_002",
          "attack_002",
          "attack_008",
          "attack_001"
        ],
        defense: [
          "defense_008",
          "defense_005",
          "defense_001",
          "defense_002"
        ],
        source_sha256: "7529a92d56be9f6064046e2ed184ae34be7cf9a18f28d35c009de3e460bd12bf",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=6",
        previous_source_sha256: "bbeff1a89a9d799ee6df601bb67acdc5e280381fa9643529b45ad2afad384bd6"
      },
      event_006: {
        label: "LINE \u5E33\u865F\u906D\u99ED\uFF0C\u5F71\u97FF\u53F0\u7063\u653F\u8ECD\u4EBA\u58EB\u6848\uFF082021\uFF09",
        region: "user",
        score: 3,
        attack: [
          "attack_009",
          "attack_007",
          "attack_004"
        ],
        defense: [
          "defense_009",
          "defense_011",
          "defense_002"
        ],
        source_sha256: "fdccd84bc4f1a0725af2d0fed9a959ca0a53aaa71098cf7492e5a85532e549e1",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=7",
        previous_source_sha256: "06b4798fd2cc3f217f8e298b04b0e9c4bb5f64c92ad00c3a4816ee80ded46db8"
      },
      event_007: {
        label: "Mustang Panda \u9B5A\u53C9\u5F0F\u91E3\u9B5A\uFF082022\u20132023\uFF09",
        region: "user",
        score: 3,
        attack: [
          "attack_011",
          "attack_007",
          "attack_008"
        ],
        defense: [
          "defense_008",
          "defense_002",
          "defense_012"
        ],
        source_sha256: "0a306eee87c79fa3ed74a1fb5fe1e19fc0ba41bff952d6e67f3612879669e45d",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=8",
        previous_source_sha256: "a35b8f93b8c2c7d4c0e39216c2b276a188cfabf458f681c7f00f7ccc7d466c9f"
      },
      event_008: {
        label: "NotPetya \u6BC0\u6EC5\u6027\u52D2\u7D22\u8207\u8CC7\u6599\u62B9\u9664\u653B\u64CA\uFF082017\uFF09",
        region: "app",
        score: 3,
        attack: [
          "attack_012",
          "attack_006",
          "attack_010"
        ],
        defense: [
          "defense_010",
          "defense_003",
          "defense_005"
        ],
        source_sha256: "e8bc255950ca4d2000474088a915e4e69f7602f22278fa401010095a685f1b52",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=9",
        previous_source_sha256: "64480ed7577b778fbac0c6e20959a514565a1191b3bbb4bd5919f71564dbe096"
      },
      event_009: {
        label: "\u5FAE\u8EDF Exchange Server \u96F6\u65E5\u6F0F\u6D1E\u653B\u64CA\uFF082021\uFF09",
        region: "app",
        score: 3,
        attack: [
          "attack_006",
          "attack_008",
          "attack_007"
        ],
        defense: [
          "defense_007",
          "defense_012",
          "defense_001"
        ],
        source_sha256: "e471c235fd4df20799ead5362f238fd9712990974df64cc066fee8799aebc2ab",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=10",
        previous_source_sha256: "3ba8f0245ff8334e70b52211ad66be1c49adbcbd2f16b7230e2bec1b0058164d"
      },
      event_010: {
        label: "HTTP/2 Rapid Reset DDoS \u653B\u64CA\u4E8B\u4EF6\uFF082023\uFF09",
        region: "network",
        score: 3,
        attack: [
          "attack_002",
          "attack_005",
          "attack_001"
        ],
        defense: [
          "defense_008",
          "defense_002",
          "defense_008"
        ],
        source_sha256: "9f4f147461701a0da5734e31b734102109551f56176a8871849b30f4880b70d3",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=12",
        previous_source_sha256: "5929537dba70daf05b336f7d3047c59d46d2cc71b611f4b33cfe7dd3fe1e8761"
      },
      event_011: {
        label: "\u88F4\u6D1B\u897F\u8A2A\u53F0\u671F\u9593 DDoS \u8207\u770B\u677F\u7AC4\u6539\uFF082022\uFF09",
        region: "network",
        score: 3,
        attack: [
          "attack_002",
          "attack_006",
          "attack_005"
        ],
        defense: [
          "defense_008",
          "defense_001",
          "defense_007"
        ],
        source_sha256: "5f73d9e27ab0129f073d5cbac6e5a248a579a9a8916e7117834052b3ecf45103",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=13",
        previous_source_sha256: "858b930d3412e3e00f3a54aaf021ac8127e1132901438d81a7bf646ba51eb82c"
      },
      event_012: {
        label: "\u70CF\u514B\u862D Viasat \u885B\u661F\u7DB2\u8DEF\u7671\u7613\u4E8B\u4EF6\uFF082022\uFF09",
        region: "device",
        score: 3,
        attack: [
          "attack_003",
          "attack_001",
          "attack_008"
        ],
        defense: [
          "defense_008",
          "defense_010",
          "defense_001"
        ],
        source_sha256: "167c56631b0a27e3b262b8a8101dcfbbde37e7fe0e64ab2e89d8ce9bb22f196b",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=14",
        previous_source_sha256: "91077783293f183bd498a5ba9f185408ab8f4817ec8a3afc3899ee0a25b1e160"
      },
      event_013: {
        label: "TRITON/TRISIS \u5DE5\u696D\u63A7\u5236\u7CFB\u7D71\u653B\u64CA\u4E8B\u4EF6\uFF082017\uFF09",
        region: "device",
        score: 3,
        attack: [
          "attack_008",
          "attack_006",
          "attack_001"
        ],
        defense: [
          "defense_001",
          "defense_010",
          "defense_003"
        ],
        source_sha256: "d1ef0007884c13d7563f8c0840bc4d0aa85d8a7569f8ccb3188763a781a1a1bd",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=15",
        previous_source_sha256: "5e1d320bd04197da97f3ce315734b2499530d900100176257446a25ddcc8da5d"
      },
      event_014: {
        label: "Colonial Pipeline \u8F38\u6CB9\u7BA1\u7DDA\u52D2\u7D22\u8EDF\u9AD4\u4E8B\u4EF6\uFF082021\uFF09",
        region: "data",
        score: 3,
        attack: [
          "attack_004",
          "attack_003",
          "attack_010"
        ],
        defense: [
          "defense_009",
          "defense_002",
          "defense_003"
        ],
        source_sha256: "da4bde15f92abefb66b933035b6cd0b9ba2a69d660fefebc98009a8466820967",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=16",
        previous_source_sha256: "209f49cc3c4da30122e84141fe423f964cf51c6faed60a6e4fdc21ef87c56107"
      },
      event_015: {
        label: "MOVEit Transfer \u5927\u898F\u6A21\u8CC7\u6599\u5916\u6D29\u4E8B\u4EF6\uFF082023\uFF09",
        region: "data",
        score: 3,
        attack: [
          "attack_005",
          "attack_008",
          "attack_007"
        ],
        defense: [
          "defense_010",
          "defense_008",
          "defense_004"
        ],
        source_sha256: "11e2833f0b4a722ad48bfa7f64bcccf41559b28bed2a7015b928be6dacbdae5b",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=17",
        previous_source_sha256: "bdeed6efedcefd69016216a1a0b97d2cc1b9bb2632b7394143ef939802f76f09"
      },
      event_016: {
        label: "Reddit \u54E1\u5DE5\u906D\u91E3\u9B5A\u653B\u64CA\uFF082023\uFF09",
        region: "user",
        score: 2,
        attack: [
          "attack_011",
          "attack_004"
        ],
        defense: [
          "defense_002",
          "defense_009"
        ],
        source_sha256: "fa968004f1051e4b44aebd02d0926e9da162ed044b2958bb7dced5d9becf8bf8",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=18",
        previous_source_sha256: "eefcafe4f94c1203aff2beca374ec9ddac03461c37c5e5b7ae776bca1350bb1e"
      },
      event_017: {
        label: "SEC \u5B98\u65B9 X \u5E33\u865F\u906D SIM Swap \u653B\u64CA\uFF082024\uFF09",
        region: "user",
        score: 2,
        attack: [
          "attack_011",
          "attack_005"
        ],
        defense: [
          "defense_009",
          "defense_011"
        ],
        source_sha256: "10693a5e1dde380e7809f2351c4a91385cf65ed791421eba2f466d26619144b0",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=19",
        previous_source_sha256: "3991c7a615d3bddd8c83fa252f007c4efdab0585b10a9e53102505d06200e4d2"
      },
      event_018: {
        label: "Caesars Entertainment \u793E\u4EA4\u5DE5\u7A0B\u8CC7\u6599\u5916\u6D29\uFF082023\uFF09",
        region: "user",
        score: 2,
        attack: [
          "attack_011",
          "attack_009"
        ],
        defense: [
          "defense_009",
          "defense_006"
        ],
        source_sha256: "d1f90d5a9526e9ef43ab367d7caff06c07094e7fda8784dde6c75654efaa7d1c",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=20",
        previous_source_sha256: "19a27fb43d7e052858da37689c62009632ecd96d3801166932a2126ad231acd5"
      },
      event_019: {
        label: "Flax Typhoon \u5BC4\u751F\u96E2\u5730\u6EF2\u900F\uFF082021\u20132023\uFF09",
        region: "app",
        score: 2,
        attack: [
          "attack_008",
          "attack_008"
        ],
        defense: [
          "defense_007",
          "defense_012"
        ],
        source_sha256: "b599c8332b92d543ea22c796caefae8923b0f578f6114e06bf22914234b01a61",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=21",
        previous_source_sha256: "2db98df7062b1c5313cd9c2af8961ebf5579c529398d0cd994890f663eea0aaa"
      },
      event_020: {
        label: "Okta \u5BA2\u670D\u7CFB\u7D71\u906D\u672A\u6388\u6B0A\u5B58\u53D6\uFF082023\uFF09",
        region: "app",
        score: 2,
        attack: [
          "attack_004",
          "attack_009"
        ],
        defense: [
          "defense_011",
          "defense_002"
        ],
        source_sha256: "5660b94f5e3eea3f711310d91aa27a0d002f7abb471eef990495cd586bf0f446",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=22",
        previous_source_sha256: "7997a1717346b213a772984b3d96c1ccb7c44e2b43fb621789c1eaf5d935a61d"
      },
      event_021: {
        label: "Slack GitHub \u7A0B\u5F0F\u78BC\u5132\u5B58\u5EAB\u906D\u5B58\u53D6\uFF082022\uFF09",
        region: "app",
        score: 2,
        attack: [
          "attack_004",
          "attack_001"
        ],
        defense: [
          "defense_011",
          "defense_007"
        ],
        source_sha256: "008ef1bd7b7addb1d16ad1c21af349d8165f39ec44c2b855e62c2d0f7db2a3a8",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=23",
        previous_source_sha256: "add72d3475429db5e92fd310cc915947ae8ff3b6a644da58d81c1e1fad18af68"
      },
      event_022: {
        label: "Microsoft \u670D\u52D9\u906D Layer 7 DDoS \u653B\u64CA\uFF082023\uFF09",
        region: "network",
        score: 2,
        attack: [
          "attack_002",
          "attack_002"
        ],
        defense: [
          "defense_002",
          "defense_008"
        ],
        source_sha256: "c08fda82196a9c1bd22a025450a6cdfccfde866f3cf78199ab47b849e08946e2",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=24",
        previous_source_sha256: "fc57441b0d6595ca14c5c8253d8375e3aad0493df3a5710400649fcfb1b6dd66"
      },
      event_023: {
        label: "\u7FA9\u5927\u5229\u5916\u4EA4\u90E8\u8207\u6A5F\u5834\u7DB2\u7AD9\u906D DDoS \u653B\u64CA\uFF082024\uFF09",
        region: "network",
        score: 2,
        attack: [
          "attack_002",
          "attack_002"
        ],
        defense: [
          "defense_008",
          "defense_005"
        ],
        source_sha256: "be3eab4942110381305afd0b3f3acafd86743d5df593551f14b1c87fb2190da6",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=25",
        previous_source_sha256: "8e96c1b2ddb7234f8df8815bd67439e97c48015ae5481f67ce6d6f0017332587"
      },
      event_024: {
        label: "\u8CFD\u666E\u52D2\u65AF\u653F\u5E9C\u5165\u53E3\u7DB2\u7AD9\u906D DDoS \u653B\u64CA\uFF082024\uFF09",
        region: "network",
        score: 2,
        attack: [
          "attack_002",
          "attack_005"
        ],
        defense: [
          "defense_008",
          "defense_002"
        ],
        source_sha256: "4abad614465ef8c36cfb179f43d96518c3e9ff0ea1b5ec2ae57b2afd2835d9e9",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=26",
        previous_source_sha256: "b26ca8db9a73623c2f7fec89601e98d505ccb97a927b22a77d656d66e123a4ef"
      },
      event_025: {
        label: "BlackTech \u4F9B\u61C9\u93C8\u8207\u8DEF\u7531\u5668\u653B\u64CA\uFF082023\uFF09",
        region: "device",
        score: 2,
        attack: [
          "attack_008",
          "attack_012"
        ],
        defense: [
          "defense_001",
          "defense_002"
        ],
        source_sha256: "c28c1e35040be3cd2935dde22ede669cd84a678cd636c273ab90b2b792400d3e",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=27",
        previous_source_sha256: "cdb9c7ee301dcf73d84e4547fd82d3823a711ab96e3dc7a8750ceb6ae8926561"
      },
      event_026: {
        label: "Flame \u9593\u8ADC\u60E1\u610F\u7A0B\u5F0F\u4E8B\u4EF6\uFF082010\uFF09",
        region: "device",
        score: 2,
        attack: [
          "attack_008",
          "attack_007"
        ],
        defense: [
          "defense_012",
          "defense_001"
        ],
        source_sha256: "011849d796771c85649ee24746390aa18d6d2e952b7551fbb47e559fd6a35cb5",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=28",
        previous_source_sha256: "967398b94acc60b184b69dc498106e1d8f0f0f053455c7c48db43a7a4b5bf6f5"
      },
      event_027: {
        label: "WD My Book Live NAS \u906D\u9060\u7AEF\u6E05\u9664\u8CC7\u6599\uFF082021\uFF09",
        region: "device",
        score: 2,
        attack: [
          "attack_006",
          "attack_003"
        ],
        defense: [
          "defense_010",
          "defense_005"
        ],
        source_sha256: "16b827f46425a20dad4a2604c1cb42133b8eed6efbe29e7de67b98c3c73e0089",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=29",
        previous_source_sha256: "3eec502b2f55af72c206e1bdd298b2111bbdbdf1d7662b2d807b679944e5fdf4"
      },
      event_028: {
        label: "Amazon \u54E1\u5DE5\u806F\u7D61\u8CC7\u6599\u5916\u6D29\uFF082024\uFF09",
        region: "data",
        score: 2,
        attack: [
          "attack_006",
          "attack_007"
        ],
        defense: [
          "defense_004",
          "defense_007"
        ],
        source_sha256: "d7911e0758cde4f0dc1ae02869217d6f4465e6630ae89a029d5b1cb0161e0fae",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=30",
        previous_source_sha256: "c71d4f1407e41cc13c69f870a4ea47283b0db6df2ff5eff8b7fdff73c9db6486"
      },
      event_029: {
        label: "IMF Email \u5E33\u865F\u906D\u5165\u4FB5\uFF082024\uFF09",
        region: "data",
        score: 2,
        attack: [
          "attack_004",
          "attack_007"
        ],
        defense: [
          "defense_009",
          "defense_011"
        ],
        source_sha256: "65714c42f47f4b2c89ef8402f39de79c442117cf7d6c3aea493efe342e2bb77a",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=31",
        previous_source_sha256: "7af5eddf544310f3f70f20456ccafeff6444870bd8f6e518c0c226108d061dc8"
      },
      event_030: {
        label: "Booking.com \u5BA2\u6236\u8CC7\u6599\u906D\u672A\u6388\u6B0A\u5B58\u53D6\uFF082026\uFF09",
        region: "data",
        score: 2,
        attack: [
          "attack_001",
          "attack_007"
        ],
        defense: [
          "defense_001",
          "defense_007"
        ],
        source_sha256: "d09004a14b753b23e4791a119535d4f5c7a8ad148b93b560385aec8ac4f3cfdd",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=32",
        previous_source_sha256: "a64ffeeba362cf1e1d88f4664a1fe9146ee7789664f1bb5a8bf95637fcef513a"
      },
      event_031: {
        label: "Burger King \u5B98\u65B9 Twitter \u5E33\u865F\u906D\u99ED\uFF082013\uFF09",
        region: "user",
        score: 1,
        attack: [
          "attack_009",
          "attack_011"
        ],
        defense: [
          "defense_009",
          "defense_002"
        ],
        source_sha256: "e5df2f2ff9b3403b12de1d203c5517eff1d3a28839582f8ec134bff95da75b30",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=33",
        previous_source_sha256: "60c02145c0fd153d888580ccb405e2209fcea538ebb432d585f3af4c7ede2a38"
      },
      event_032: {
        label: "British Army Twitter\uFF0FYouTube \u5E33\u865F\u906D\u5165\u4FB5\uFF082022\uFF09",
        region: "user",
        score: 1,
        attack: [
          "attack_011",
          "attack_005"
        ],
        defense: [
          "defense_009",
          "defense_002"
        ],
        source_sha256: "de153f0379b807c2813ccdff193975d3df5c3224afcdba37e2546be67626e73c",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=34",
        previous_source_sha256: "0b0e573043c577c0bb816b0ed9ee197285b67533fc70e247c2fb30f265b341d0"
      },
      event_033: {
        label: "Elmo \u5B98\u65B9 X \u5E33\u865F\u906D\u99ED\uFF082025\uFF09",
        region: "user",
        score: 1,
        attack: [
          "attack_009",
          "attack_005"
        ],
        defense: [
          "defense_009",
          "defense_002"
        ],
        source_sha256: "e7e707b6a1e3bae42699f7b1dffab6d6965cf275f23bf7026d277678b1a9ee6b",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=35",
        previous_source_sha256: "1fb5a108443799204d179a673be7c26efd6896acc8adc7d1a69c2c449908308e"
      },
      event_034: {
        label: "DOGE.gov \u7DB2\u7AD9\u5167\u5BB9\u88AB\u5916\u90E8\u4FEE\u6539\uFF082025\uFF09",
        region: "app",
        score: 1,
        attack: [
          "attack_001",
          "attack_005"
        ],
        defense: [
          "defense_001",
          "defense_007"
        ],
        source_sha256: "a8aed0205ba483e9c0d211e6e6c97efebb88142a5d051618d815466d988c64bd",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=36",
        previous_source_sha256: "093676a41b39470e7565d7954ed954f23df622c78c46c2245e13dc8490799ed4"
      },
      event_035: {
        label: "The Sun\uFF0FSunday Times \u7DB2\u7AD9\u906D\u7AC4\u6539\uFF082014\uFF09",
        region: "app",
        score: 1,
        attack: [
          "attack_005",
          "attack_001"
        ],
        defense: [
          "defense_010",
          "defense_007"
        ],
        source_sha256: "06df09bc59d323bb9600f6c3a58cf2977dbdf650df0e97e0844ad83f3626a1e9",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=37",
        previous_source_sha256: "453aaa733a16cb0246d52546c42528bb74501ee4286755c70d02888c4b031195"
      },
      event_036: {
        label: "Seiko USA \u7DB2\u7AD9\u906D\u7AC4\u6539\uFF082026\uFF09",
        region: "app",
        score: 1,
        attack: [
          "attack_005",
          "attack_001"
        ],
        defense: [
          "defense_007",
          "defense_005"
        ],
        source_sha256: "3f7b560345cb14d1528f9bece16d2adbf7bbb21ec2d4b5417421ebf4368c38dc",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=38",
        previous_source_sha256: "be95d5f7dcacf1f993a9ba1e422d35a2d706ce1ffffc41b9f39a15a46b7064a1"
      },
      event_037: {
        label: "Charles Schwab \u5B98\u7DB2\u8207 App \u906D DDoS\uFF082013\uFF09",
        region: "network",
        score: 1,
        attack: [
          "attack_002",
          "attack_002"
        ],
        defense: [
          "defense_002",
          "defense_008"
        ],
        source_sha256: "8a3ddecbd027f13a1f1593eb010b34cc076e927c733705cad4776384361727e8",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=39",
        previous_source_sha256: "76060be1ceb254b076fee538a32db5e973af32c971a847dc35e48a072ec3af02"
      },
      event_038: {
        label: "Operation Muscular \u8CC7\u6599\u6514\u622A\u4E8B\u4EF6\uFF082012\uFF09",
        region: "network",
        score: 1,
        attack: [
          "attack_007",
          "attack_001"
        ],
        defense: [
          "defense_004",
          "defense_002"
        ],
        source_sha256: "0b3eb305f5d31b022999a161913642c77baaca6e583d46f47d8458fcb2f8916a",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=40",
        previous_source_sha256: "aeeeadfb527c2a7a097be96c5e2048f1328542366229e798d27abd75facbc8da"
      },
      event_039: {
        label: "\u6B50\u6D32\u8B70\u6703\u7DB2\u7AD9\u906D DDoS \u653B\u64CA\uFF082022\uFF09",
        region: "network",
        score: 1,
        attack: [
          "attack_002",
          "attack_002"
        ],
        defense: [
          "defense_008",
          "defense_002"
        ],
        source_sha256: "cb5be7d31da72ff4be6e4f72516749381b59bde4db48459045dc7f1babe29b8a",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=47",
        previous_source_sha256: "216d659c83d861d8b3b42bab6d4d60eb0fe1f4352581909e0bc4e91ec9a6d2fa"
      },
      event_040: {
        label: "PewDiePie \u5370\u8868\u6A5F\u4E8B\u4EF6\uFF082018\uFF09",
        region: "device",
        score: 1,
        attack: [
          "attack_001",
          "attack_001"
        ],
        defense: [
          "defense_008",
          "defense_001"
        ],
        source_sha256: "5b9ccb87fb4b40b0ad0ce00c894f41c0a990f1b19418cc498967f91179a44c0f",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=46",
        previous_source_sha256: "667650d6a3181fc0241756207d5da24b72c95fa652e9c1d91f8edae61c367a11"
      },
      event_041: {
        label: "Saudi Aramco\uFF0FShamoon \u7834\u58DE\u6027\u60E1\u610F\u7A0B\u5F0F\u4E8B\u4EF6\uFF082012\uFF09",
        region: "device",
        score: 1,
        attack: [
          "attack_010",
          "attack_003"
        ],
        defense: [
          "defense_005",
          "defense_012"
        ],
        source_sha256: "32ed9817f39786980fc598bdf8f43758034ba93126e3d6922ce9e39c439edc41",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=45",
        previous_source_sha256: "6fda02b5cf20d9b24579dc1bc18c23f5192aeacf1264e2fa54723f799b65a945"
      },
      event_042: {
        label: "Ring \u5BB6\u7528\u651D\u5F71\u6A5F\u5E33\u865F\u906D\u5165\u4FB5\u4E8B\u4EF6\uFF082019\uFF09",
        region: "device",
        score: 1,
        attack: [
          "attack_004",
          "attack_001"
        ],
        defense: [
          "defense_009",
          "defense_002"
        ],
        source_sha256: "632c6d93d6ea57874b391a6ed2b64936c7a7f7dd5bad12da217fa5866fb1ec3f",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=44",
        previous_source_sha256: "14975a49e8eb00a4734ed5b63f9a5026e458fc530b25887e1418d54d0765f78d"
      },
      event_043: {
        label: "Cartier \u6709\u9650\u5BA2\u6236\u8CC7\u6599\u906D\u672A\u6388\u6B0A\u5B58\u53D6\uFF082025\uFF09",
        region: "data",
        score: 1,
        attack: [
          "attack_001",
          "attack_007"
        ],
        defense: [
          "defense_001",
          "defense_007"
        ],
        source_sha256: "b583b83127e4fd79022595d7d756d2179fedda4866c7c622ac12599988fbb20c",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=43",
        previous_source_sha256: "8ca2d8e7b751040379cc082904c68cbd3cfa551bbc3b8868df26d6fe6a1dc018"
      },
      event_044: {
        label: "Aura \u8A9E\u97F3\u91E3\u9B5A\u8CC7\u6599\u4E8B\u4EF6\uFF082026\uFF09",
        region: "data",
        score: 1,
        attack: [
          "attack_011",
          "attack_009"
        ],
        defense: [
          "defense_009",
          "defense_011"
        ],
        source_sha256: "24919831a5cccf28a0449f39bdbae4a0d1945c5243784c0538bfad7558ca23e1",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=42",
        previous_source_sha256: "58e65db273377ee071d359955811ca32ddfe58630e163044eb726b3b6ecfdac3"
      },
      event_045: {
        label: "Loblaw \u6709\u9650\u5BA2\u6236\u8CC7\u6599\u5916\u6D29\uFF082026\uFF09",
        region: "data",
        score: 1,
        attack: [
          "attack_001",
          "attack_007"
        ],
        defense: [
          "defense_001",
          "defense_007"
        ],
        source_sha256: "ad74ca7a1b0814eedf2e3b2633123998a08198a03edb336d954dd9191d94cc9b",
        source_media: "source_archive/cards_20261014/\u4E8B\u4EF6\u5361_70x120mm.pdf#page=41",
        previous_source_sha256: "12117bd593c84716c27ff609147d87d34cdf4c7d27f27567d6428c3ad5a3d3cc"
      }
    },
    root_confirmation: "\u8A2D\u8A08\u8005\u65BC 2026-10-09 \u78BA\u8A8D\uFF1AGame 1 \u4E00\u5F35 ROOT \u66FF\u4EE3\u4E00\u5F35\u4EFB\u610F\u9632\u5B88\u5361\uFF1BGame 2 \u4E0D\u6DF7\u5165\u6280\u8853\u5361\u724C\u5806\uFF0C\u50C5\u7279\u6B8A\u5361\u63D0\u793A\u4F7F\u7528\uFF08\u7279\u6B8A\u6548\u679C\u5C1A\u672A\u5BE6\u4F5C\uFF09\u3002",
    artwork_review: {
      version: "2026-10-14-pdf",
      method: "Reviewed PDF renders and source-image similarity, stable IDs; gameplay requirements unchanged",
      mapping: "res://data/pdf_card_pages.json"
    }
  };

  // data/event_booklet.json
  var event_booklet_default = {
    source: "\u8CC7\u5B89\u4E8B\u4EF6\u4ECB\u7D39\u672C.pdf",
    source_sha256: "f02aea43937de00aa9eff0b5ff03838e032576065912dce247474ea722f9ea6b",
    note: "\u4F9D\u4E8B\u4EF6\u540D\u7A31\u9010\u9801\u5C0D\u7167\uFF1B\u4FDD\u7559\u4F86\u6E90\u539F\u6587\u3002",
    events: {
      event_001: {
        page: 1,
        card_title: "Uber \u5167\u90E8\u7CFB\u7D71\u906D\u5165\u4FB5\u4E8B\u4EF6\uFF082022\uFF09",
        texture: "res://assets/event_booklet/page-01.jpg",
        description: "\u653B\u6483\u8005\u5148\u53D6\u5F97\u4E00\u540D\u5916\u90E8\u627F\u5305\u5546\u7684\u5E33\u865F\u8207\u5BC6\u78BC\uFF0C\u518D\u900F\u904E\u4E0D\u65B7\u767C\u9001\u767B\u5165\u9A57\u8B49\u901A\u77E5\u3002\u4F7F\u7528\u8005\u901A\u904E\u591A\u56E0\u7D20\u9A57\u8B49\uFF0C\u6210\u529F\u767B\u5165\u5F8C\uFF0C\u653B\u6483\u8005\u9032\u4E00\u6B65\u5B58\u53D6Uber\u7684\u5167\u90E8\u7CFB\u7D71\uFF0C\u4E26\u53D6\u5F97\u66F4\u591A\u5E33\u865F\u8207\u7CFB\u7D71\u6B0A\u9650\u3002"
      },
      event_002: {
        page: 2,
        card_title: "Stuxnet \u96E2\u5FC3\u6A5F\u7834\u58DE\u8207\u91DD\u5C0D\u6027\u653B\u64CA\u4E8B\u4EF6\uFF082010\uFF09",
        texture: "res://assets/event_booklet/page-02.jpg",
        description: "Stuxnet\u60E1\u610F\u7A0B\u5F0F\u88AB\u767C\u73FE\u3002\u653B\u64CA\u8005\u5229\u7528\u60E1\u610F\u7A0B\u5F0F\u5165\u4FB5\u5DE5\u696D\u63A7\u5236\u7CFB\u7D71\uFF0C\u4E26\u7279\u5225\u9396\u5B9A\u4F0A\u6717\u6838\u8A2D\u65BD\u4E2D\u7684\u96E2\u5FC3\u6A5F\u8A2D\u5099 \u3002 \u6210\u529F\u9032\u5165\u7CFB\u7D71\u5F8C \uFF0CStuxnet \u6703\u4FEE\u6539\u63A7\u5236\u6307\u4EE4 \uFF0C \u4F7F\u96E2\u5FC3\u6A5F\u904B\u8F49\u7570\u5E38\uFF0C\u9032\u800C\u9020\u6210\u8A2D\u5099\u6545\u969C\u6216\u640D\u58DE\u3002"
      },
      event_003: {
        page: 3,
        card_title: "Equifax \u5927\u898F\u6A21\u6A5F\u654F\u8CC7\u6599\u5916\u6D29\u4E8B\u4EF6\uFF082017\uFF09",
        texture: "res://assets/event_booklet/page-03.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u7DB2\u7AD9\u7CFB\u7D71\u4E2D\u7684\u5DF2\u77E5\u6F0F\u6D1E\u9032\u5165\u5167\u90E8\u7CFB\u7D71\uFF0C\u4E26\u5728\u4E00\u6BB5\u6642\u9593\u5167\u6301\u7E8C\u5B58\u53D6\u8CC7\u6599\u3002\u6700\u5F8C\u5C0E\u81F4\u5927\u91CF\u4F7F\u7528\u8005\u7684\u59D3\u540D\u3001\u51FA\u751F\u65E5\u671F\u3001\u5730\u5740\u3001\u793E\u6703\u5B89\u5168\u865F\u78BC\u7B49\u500B\u4EBA\u8CC7\u8A0A\u906D\u5230\u5916\u6D29\u3002"
      },
      event_004: {
        page: 4,
        card_title: "Log4Shell \u96F6\u65E5\u6F0F\u6D1E\u5EE3\u6CDB\u653B\u64CA\u4E8B\u4EF6\uFF082021\uFF09",
        texture: "res://assets/event_booklet/page-04.jpg",
        description: "Log4j\u662F\u8A31\u591A\u7DB2\u7AD9\u8207\u4F01\u696D\u7528\u4F86\u8A18\u9304\u7CFB\u7D71\u904B\u4F5C\u8CC7\u8A0A\u7684\u5DE5\u5177\uFF0C\u4F46\u5176\u4E2D\u5B58\u5728\u540D\u70BALog4Shell\u7684\u5B89\u5168\u6F0F\u6D1E\u3002\u99ED\u5BA2\u53EF\u5728\u50B3\u9001\u7D66\u7DB2\u7AD9\u7684\u8A0A\u606F\u4E2D\u52A0\u5165\u60E1\u610F\u5167\u5BB9\uFF0C\u8B93\u6709\u6F0F\u6D1E\u7684\u7CFB\u7D71\u5728\u8A18\u9304\u8A0A\u606F\u6642\uFF0C\u4E0B\u8F09\u4E26\u57F7\u884C\u99ED\u5BA2\u7684\u7A0B\u5F0F\u3002\u6F0F\u6D1E\u66DD\u5149\u5F8C\u51FA\u73FE\u5927\u91CF\u653B\u64CA\uFF0C\u696D\u8005\u56E0\u6B64\u7DCA\u6025\u66F4\u65B0\u8EDF\u9AD4\u4E26\u4FEE\u88DC\u6F0F\u6D1E\u3002"
      },
      event_005: {
        page: 5,
        card_title: "Dyn DNS \u5927\u898F\u6A21 DDoS \u653B\u64CA\u4E8B\u4EF6\uFF082016\uFF09",
        texture: "res://assets/event_booklet/page-05.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u5927\u91CF\u906D\u60E1\u610F\u7A0B\u5F0F\u63A7\u5236\u7684\u7269\u806F\u7DB2\u88DD\u7F6E\uFF0C\u540C\u6642\u5411Dyn\u7684\u4F3A\u670D\u5668\u767C\u9001\u5927\u91CF\u8ACB\u6C42\uFF0C\u9020\u6210\u7CFB\u7D71\u7121\u6CD5\u6B63\u5E38\u8655\u7406\u6D41\u91CF \u3002 \u4E8B\u4EF6\u671F\u9593 \uFF0CTwitter\u3001Netflix\u3001Spotify\u7B49\u591A\u500B\u77E5\u540D\u7DB2\u7AD9\u8207\u670D\u52D9\u4E00\u5EA6\u7121\u6CD5\u6B63\u5E38\u5B58\u53D6\u3002"
      },
      event_006: {
        page: 6,
        card_title: "LINE \u5E33\u865F\u906D\u99ED\uFF0C\u5F71\u97FF\u53F0\u7063\u653F\u8ECD\u4EBA\u58EB\u6848\uFF082021\uFF09",
        texture: "res://assets/event_booklet/page-06.jpg",
        description: "\u53F0\u7063\u767E\u9918\u540D\u653F\u5E9C\u3001\u653F\u9EE8\u8207\u8ECD\u65B9\u4EBA\u58EB\u7684LINE \u5E33\u865F\u906D\u99ED\uFF0C\u90E8\u5206\u804A\u5929\u5167\u5BB9\u7591\u4F3C\u5916\u6D29\uFF0C\u90E8\u5206\u5E33\u865F\u7684\u8A0A\u606F\u52A0\u5BC6\u529F\u80FD\u4E5F\u88AB\u767C\u73FE\u95DC\u9589\u3002LINE \u767C\u73FE\u7570\u5E38\u5F8C\u901A\u77E5\u53EF\u80FD\u53D7\u5F71\u97FF\u7684\u7528\u6236\u3001\u52A0\u5F37\u4FDD\u8B77\u63AA\u65BD\u4E26\u5411\u8B66\u65B9\u5831\u6848\uFF0C\u4E8B\u4EF6\u5F15\u767C\u5C0D\u516C\u52D9\u8CC7\u8A0A\u5916\u6D29\u8207\u570B\u5BB6\u5B89\u5168\u7684\u7591\u616E\u3002"
      },
      event_007: {
        page: 7,
        card_title: "Mustang Panda \u9B5A\u53C9\u5F0F\u91E3\u9B5A\uFF082022\u20132023\uFF09",
        texture: "res://assets/event_booklet/page-07.jpg",
        description: "Mustang Panda\u99ED\u5BA2\u7D44\u7E54\u6301\u7E8C\u5C0D\u653F\u5E9C\u3001\u5916\u4EA4\u8207\u76F8\u95DC\u6A5F\u69CB\u767C\u52D5\u91DD\u5C0D\u6027\u653B\u64CA\u3002\u653B\u64CA\u8005\u6703\u5229\u7528\u8207\u6642\u4E8B\u6216\u516C\u52D9\u76F8\u95DC\u7684\u5167\u5BB9\u88FD\u4F5C\u5047\u90F5\u4EF6\u8207\u60E1\u610F\u9644\u4EF6\uFF0C\u8A98\u4F7F\u7279\u5B9A\u76EE\u6A19\u958B\u555F\u6A94\u6848\u3002\u7576\u53D7\u5BB3\u8005\u958B\u555F\u5F8C\uFF0C\u60E1\u610F\u7A0B\u5F0F\u5C31\u53EF\u80FD\u88AB\u5B89\u88DD\uFF0C\u8B93\u653B\u64CA\u8005\u9032\u4E00\u6B65\u7ACA\u53D6\u8CC7\u6599\u6216\u63A7\u5236\u96FB\u8166\u3002"
      },
      event_008: {
        page: 8,
        card_title: "NotPetya \u6BC0\u6EC5\u6027\u52D2\u7D22\u8207\u8CC7\u6599\u62B9\u9664\u653B\u64CA\uFF082017\uFF09",
        texture: "res://assets/event_booklet/page-08.jpg",
        description: "\u653B\u64CA\u8005\u5148\u900F\u904E\u906D\u5165\u4FB5\u7684\u8EDF\u9AD4\u66F4\u65B0\u6A5F\u5236\u6563\u64AD\u60E1\u610F\u7A0B\u5F0F\uFF0C\u4E4B\u5F8C\u518D\u5229\u7528\u7CFB\u7D71\u6F0F\u6D1E\u8207\u5E33\u865F\u6191\u8B49\u5728\u4F01\u696D\u5167\u90E8\u7DB2\u8DEF\u4E2D\u6301\u7E8C\u64F4\u6563\u3002\u53D7\u611F\u67D3\u7684\u96FB\u8166\u6703\u7121\u6CD5\u6B63\u5E38\u555F\u52D5\uFF0C\u6A94\u6848\u8207\u7CFB\u7D71\u8CC7\u6599\u4E5F\u53EF\u80FD\u906D\u5230\u7834\u58DE\uFF0C\u5C0E\u81F4\u591A\u5BB6\u4F01\u696D\u7684\u71DF\u904B\u4E2D\u65B7\u3002"
      },
      event_009: {
        page: 9,
        card_title: "\u5FAE\u8EDF Exchange Server \u96F6\u65E5\u6F0F\u6D1E\u653B\u64CA\uFF082021\uFF09",
        texture: "res://assets/event_booklet/page-09.jpg",
        description: "\u591A\u53F0\u4F7F\u7528Microsoft Exchange Server \u7684\u4F01\u696D\u8207\u653F\u5E9C\u90F5\u4EF6\u4F3A\u670D\u5668\u906D\u5230\u653B\u64CA\u3002\u653B\u64CA\u8005\u5229\u7528\u5C1A\u672A\u4FEE\u88DC\u7684\u96F6\u65E5\u6F0F\u6D1E\u9032\u5165\u7CFB\u7D71\uFF0C\u4E26\u5728\u4F3A\u670D\u5668\u4E2D\u690D\u5165\u60E1\u610F\u7A0B\u5F0F\uFF0C\u8B93\u81EA\u5DF1\u53EF\u4EE5\u6301\u7E8C\u5B58\u53D6\u90F5\u4EF6\u3001\u7ACA\u53D6\u8CC7\u6599\u3002"
      },
      event_010: {
        page: 10,
        card_title: "HTTP/2 Rapid Reset DDoS \u653B\u64CA\u4E8B\u4EF6\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-10.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528 HTTP/2 \u901A\u8A0A\u5354\u5B9A\u7684 Rapid Reset\u5F31\u9EDE \uFF0C \u5C0D\u591A\u500B\u7DB2\u7AD9\u8207\u96F2\u7AEF\u670D\u52D9\u767C\u52D5\u5927\u898F\u6A21DDoS\u653B\u64CA\u3002\u53EF\u4EE5\u5728\u77ED\u6642\u9593\u5167\u5FEB\u901F\u5EFA\u7ACB\u4E26\u53D6\u6D88\u5927\u91CF\u9023\u7DDA\u8ACB\u6C42\uFF0C\u8B93\u4F3A\u670D\u5668\u6301\u7E8C\u6D88\u8017\u8CC7\u6E90\uFF0C\u9020\u6210\u6B63\u5E38\u4F7F\u7528\u8005\u7121\u6CD5\u9806\u5229\u5B58\u53D6\u670D\u52D9\u3002"
      },
      event_011: {
        page: 11,
        card_title: "\u88F4\u6D1B\u897F\u8A2A\u53F0\u671F\u9593 DDoS \u8207\u770B\u677F\u7AC4\u6539\uFF082022\uFF09",
        texture: "res://assets/event_booklet/page-11.jpg",
        description: "\u88F4\u6D1B\u897F\u8A2A\u53F0\u671F\u9593\uFF0C\u53F0\u7063\u591A\u500B\u653F\u5E9C\u7DB2\u7AD9\u8207\u516C\u5171\u96FB\u5B50\u770B\u677F\u906D\u5230\u7DB2\u8DEF\u653B\u64CA\u3002\u653B\u64CA\u8005\u5229\u7528\u5927\u91CF\u6D41\u91CF\u5C0D\u653F\u5E9C\u7DB2\u7AD9\u767C\u52D5DDoS\u653B\u64CA\uFF0C\u4F7F\u90E8\u5206\u7DB2\u7AD9\u77ED\u66AB\u7121\u6CD5\u6B63\u5E38\u4F7F\u7528\uFF1B\u540C\u6642\uFF0C\u90E8\u5206\u8D85\u5546\u3001\u8ECA\u7AD9\u8207\u516C\u5171\u5834\u6240\u7684\u96FB\u5B50\u770B\u677F\u4E5F\u906D\u5230\u5165\u4FB5\u4E26\u88AB\u7AC4\u6539\u5167\u5BB9\u3002"
      },
      event_012: {
        page: 12,
        card_title: "\u70CF\u514B\u862D Viasat \u885B\u661F\u7DB2\u8DEF\u7671\u7613\u4E8B\u4EF6\uFF082022\uFF09",
        texture: "res://assets/event_booklet/page-12.jpg",
        description: "\u4FC4\u70CF\u6230\u722D\u7206\u767C\u521D\u671F\uFF0CViasat\u7684KA-SAT\u885B\u661F\u7DB2\u8DEF\u906D\u5230\u7DB2\u8DEF\u653B\u64CA\u3002\u653B\u64CA\u8005\u5165\u4FB5\u885B\u661F\u901A\u8A0A\u7CFB\u7D71\u5F8C\uFF0C\u4F7F\u5927\u91CF\u885B\u661F\u6578\u64DA\u6A5F\u5931\u53BB\u9023\u7DDA\u80FD\u529B\uFF0C\u5C0E\u81F4\u70CF\u514B\u862D\u4EE5\u53CA\u6B50\u6D32\u90E8\u5206\u5730\u5340\u7684\u7DB2\u8DEF\u670D\u52D9\u4E2D\u65B7\uFF0C\u4E5F\u5F71\u97FF\u5230\u90E8\u5206\u653F\u5E9C \u3001 \u4F01\u696D\u8207\u57FA\u790E\u8A2D\u65BD\u7684\u901A\u8A0A\u3002"
      },
      event_013: {
        page: 13,
        card_title: "TRITON/TRISIS \u5DE5\u696D\u63A7\u5236\u7CFB\u7D71\u653B\u64CA\u4E8B\u4EF6\uFF082017\uFF09",
        texture: "res://assets/event_booklet/page-13.jpg",
        description: "\u4E00\u5EA7\u4E2D\u6771\u80FD\u6E90\u8A2D\u65BD\u7684\u5DE5\u696D\u63A7\u5236\u7CFB\u7D71\u906D\u5230TRITON\uFF08\u53C8\u7A31 TRISIS\uFF09\u60E1\u610F\u7A0B\u5F0F\u653B\u64CA\u3002\u653B\u64CA\u8005\u53D6\u5F97\u5167\u90E8\u7CFB\u7D71\u7684\u5B58\u53D6\u6B0A\u9650\u5F8C\uFF0C\u9032\u4E00\u6B65\u9032\u5165\u5DE5\u696D\u63A7\u5236\u7DB2\u8DEF\uFF0C\u4E26\u5C07\u60E1\u610F\u7A0B\u5F0F\u690D\u5165\u5B89\u5168\u63A7\u5236\u8A2D\u5099\u3002TRITON\u80FD\u4FEE\u6539\u63A7\u5236\u5668\u4E2D\u7684\u7A0B\u5F0F\u8207\u5B89\u5168\u529F\u80FD\uFF0C\u6700\u7D42\u9020\u6210\u5DE5\u5EE0\u7CFB\u7D71\u7570\u5E38\u4E26\u505C\u6A5F\u6578\u65E5\u3002"
      },
      event_014: {
        page: 14,
        card_title: "Colonial Pipeline \u8F38\u6CB9\u7BA1\u7DDA\u52D2\u7D22\u8EDF\u9AD4\u4E8B\u4EF6\uFF082021\uFF09",
        texture: "res://assets/event_booklet/page-14.jpg",
        description: "\u653B\u64CA\u8005\u5165\u4FB5\u516C\u53F8\u5167\u90E8 IT \u7CFB\u7D71\u4E26\u52A0\u5BC6\u90E8\u5206\u8CC7\u6599\uFF0C\u8FEB\u4F7F\u516C\u53F8\u66AB\u505C\u90E8\u5206\u71DF\u904B\uFF0C\u7531\u65BCColonialPipeline \u662F\u7F8E\u570B\u6771\u5CB8\u91CD\u8981\u7684\u71C3\u6CB9\u904B\u8F38\u7BA1\u7DDA \uFF0C\u4E8B\u4EF6\u4E00\u5EA6\u9020\u6210\u71C3\u6CB9\u4F9B\u61C9\u7DCA\u5F35\u8207\u6C11\u773E\u6436\u8CFC\u3002"
      },
      event_015: {
        page: 15,
        card_title: "MOVEit Transfer \u5927\u898F\u6A21\u8CC7\u6599\u5916\u6D29\u4E8B\u4EF6\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-15.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u7CFB\u7D71\u4E2D\u7684\u96F6\u65E5\u6F0F\u6D1E\u9032\u5165\u4F3A\u670D\u5668\uFF0C\u4E26\u690D\u5165\u60E1\u610FWeb Shell\uFF0C\u9032\u4E00\u6B65\u5B58\u53D6\u8207\u7ACA\u53D6\u5927\u91CF\u6A94\u6848\u3002\u4E8B\u4EF6\u5F71\u97FF\u591A\u5BB6\u4F01\u696D\u3001\u653F\u5E9C\u6A5F\u69CB\u8207\u5176\u4ED6\u7D44\u7E54\uFF0C\u9020\u6210\u5927\u91CF\u500B\u4EBA\u8207\u4F01\u696D\u8CC7\u6599\u5916\u6D29\u3002"
      },
      event_016: {
        page: 16,
        card_title: "Reddit \u54E1\u5DE5\u906D\u91E3\u9B5A\u653B\u64CA\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-16.jpg",
        description: "\u653B\u64CA\u8005\u5EFA\u7ACB\u5047\u7684\u516C\u53F8\u767B\u5165\u9801\u9762\uFF0C\u8A98\u4F7F\u54E1\u5DE5\u8F38\u5165\u5E33\u865F\u5BC6\u78BC\u8207\u9A57\u8B49\u8CC7\u8A0A\u3002\u53D6\u5F97\u767B\u5165\u6191\u8B49\u5F8C\uFF0C\u653B\u64CA\u8005\u6210\u529F\u9032\u5165Reddit \u90E8\u5206\u5167\u90E8\u7CFB\u7D71\uFF0C\u4E26\u5B58\u53D6\u5167\u90E8\u6587\u4EF6\u3001\u7A0B\u5F0F\u78BC\u8207\u54E1\u5DE5\u806F\u7D61\u8CC7\u8A0A\u3002"
      },
      event_017: {
        page: 17,
        card_title: "SEC \u5B98\u65B9 X \u5E33\u865F\u906D SIM Swap \u653B\u64CA\uFF082024\uFF09",
        texture: "res://assets/event_booklet/page-17.jpg",
        description: "\u653B\u64CA\u8005\u900F\u904ESIM Swap\u53D6\u5F97\u8207\u5E33\u865F\u7D81\u5B9A\u7684\u624B\u6A5F\u865F\u78BC\u63A7\u5236\u6B0A \uFF0C \u63A5\u8457\u91CD\u8A2D\u5BC6\u78BC\u4E26\u767B\u5165SEC \u7684 X \u5E33\u865F \uFF0C \u767C\u5E03\u5047\u7684\u6BD4\u7279\u5E63 ETF \u6838\u51C6\u6D88\u606F\uFF0C\u4E00\u5EA6\u9020\u6210\u5E02\u5834\u50F9\u683C\u660E\u986F\u6CE2\u52D5\u3002"
      },
      event_018: {
        page: 18,
        card_title: "Caesars Entertainment \u793E\u4EA4\u5DE5\u7A0B\u8CC7\u6599\u5916\u6D29\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-18.jpg",
        description: "\u7F8E\u570B\u5A1B\u6A02\u8207\u8CED\u5834\u516C\u53F8Caesars Entertainment\u906D\u5230\u793E\u4EA4\u5DE5\u7A0B\u653B\u64CA\u3002\u653B\u64CA\u8005\u91DD\u5C0D\u516C\u53F8\u7684\u5916\u5305IT\u652F\u63F4\u5EE0\u5546\u4E0B\u624B\uFF0C\u6210\u529F\u9032\u5165Caesars\u7684\u5167\u90E8\u7CFB\u7D71\uFF0C\u4E26\u53D6\u5F97\u90E8\u5206\u6703\u54E1\u8CC7\u6599\u5EAB\uFF0C\u5176\u4E2D\u5305\u542B\u99D5\u7167\u865F\u78BC\u8207\u793E\u6703\u5B89\u5168\u865F\u78BC\u7B49\u654F\u611F\u8CC7\u8A0A\u3002"
      },
      event_019: {
        page: 19,
        card_title: "Flax Typhoon \u5BC4\u751F\u96E2\u5730\u6EF2\u900F\uFF082021\u20132023\uFF09",
        texture: "res://assets/event_booklet/page-19.jpg",
        description: "Flax Typhoon \u6301\u7E8C\u91DD\u5C0D\u53F0\u7063\u591A\u500B\u653F\u5E9C \u3001 \u6559\u80B2\u3001\u8CC7\u8A0A\u79D1\u6280\u8207\u95DC\u9375\u57FA\u790E\u8A2D\u65BD\u7D44\u7E54\u9032\u884C\u7DB2\u8DEF\u6EF2\u900F\u3002\u653B\u64CA\u8005\u5148\u5229\u7528\u516C\u958B\u4F3A\u670D\u5668\u7684\u5DF2\u77E5\u6F0F\u6D1E\u9032\u5165\u7CFB\u7D71\uFF0C\u518D\u5927\u91CF\u4F7F\u7528 Windows\u5167\u5EFA\u5DE5\u5177\u3001\u5408\u6CD5VPN\u8EDF\u9AD4\u8207\u6709\u6548\u5E33\u865F\uFF0C\u5728\u4E0D\u5B89\u88DD\u592A\u591A\u60E1\u610F\u7A0B\u5F0F\u7684\u60C5\u6CC1\u4E0B\u9577\u671F\u6F5B\u4F0F\u65BC\u5167\u90E8\u7DB2\u8DEF\u4E2D\u3002"
      },
      event_020: {
        page: 20,
        card_title: "Okta \u5BA2\u670D\u7CFB\u7D71\u906D\u672A\u6388\u6B0A\u5B58\u53D6\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-20.jpg",
        description: "Okta\u7684\u5BA2\u670D\u7CFB\u7D71\u906D\u5230\u672A\u6388\u6B0A\u5B58\u53D6\u3002\u653B\u64CA\u8005\u53D6\u5F97\u5BA2\u670D\u7CFB\u7D71\u7684\u5E33\u865F\u6191\u8B49\u5F8C\uFF0C\u9032\u5165\u7CFB\u7D71\u4E26\u67E5\u770B\u90E8\u5206\u5BA2\u6236\u4E0A\u50B3\u7684\u652F\u63F4\u6587\u4EF6\uFF0C\u5176\u4E2D\u90E8\u5206\u6A94\u6848\u542B\u6709\u53EF\u7528\u4F86\u5192\u7528\u767B\u5165\u8EAB\u5206\u7684Session Token\uFF0C\u9032\u4E00\u6B65\u5F71\u97FF\u90E8\u5206\u5BA2\u6236\u5E33\u865F\u3002"
      },
      event_021: {
        page: 21,
        card_title: "Slack GitHub \u7A0B\u5F0F\u78BC\u5132\u5B58\u5EAB\u906D\u5B58\u53D6\uFF082022\uFF09",
        texture: "res://assets/event_booklet/page-21.jpg",
        description: "Slack \u7684\u7B2C\u4E09\u65B9\u5EE0\u5546\u906D\u5165\u4FB5\uFF0C\u90E8\u5206\u54E1\u5DE5\u7528\u4F86\u5B58\u53D6\u7A0B\u5F0F\u78BC\u7684\u6B0A\u6756\u88AB\u7ACA\u53D6\u3002\u653B\u64CA\u8005\u4E0B\u8F09Slack\u5B58\u653E\u65BCGitHub\u7684\u90E8\u5206\u79C1\u4EBA\u7A0B\u5F0F\u78BC\u3002Slack\u767C\u73FE\u5F8C\u7ACB\u5373\u505C\u7528\u906D\u7ACA\u6B0A\u6756\u4E26\u66F4\u63DB\u76F8\u95DC\u6191\u8B49\uFF0C\u540C\u6642\u8868\u793A\uFF0C\u88AB\u4E0B\u8F09\u7684\u5167\u5BB9\u4E0D\u542B\u5BA2\u6236\u8CC7\u6599\u53CA\u4E3B\u8981\u7A0B\u5F0F\u78BC\uFF0C\u670D\u52D9\u904B\u4F5C\u4E5F\u672A\u53D7\u5F71\u97FF\u3002"
      },
      event_022: {
        page: 22,
        card_title: "Microsoft \u670D\u52D9\u906D Layer 7 DDoS \u653B\u64CA\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-22.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u5927\u91CF\u96F2\u7AEF\u4E3B\u6A5F\u3001\u4EE3\u7406\u4F3A\u670D\u5668\u8207\u6BAD\u5C4D\u7DB2\u8DEF \uFF0C \u540C\u6642\u5411 Microsoft \u670D\u52D9\u767C\u9001\u5927\u91CFHTTP/HTTPS\u8ACB\u6C42\uFF0C\u4F7F\u4F3A\u670D\u5668\u9700\u8981\u6301\u7E8C\u8655\u7406\u5927\u91CF\u9023\u7DDA\u8207\u904B\u7B97\uFF0C\u9020\u6210\u90E8\u5206\u670D\u52D9\u77ED\u66AB\u7121\u6CD5\u6B63\u5E38\u4F7F\u7528\u3002"
      },
      event_023: {
        page: 23,
        card_title: "\u7FA9\u5927\u5229\u5916\u4EA4\u90E8\u8207\u6A5F\u5834\u7DB2\u7AD9\u906D DDoS \u653B\u64CA\uFF082024\uFF09",
        texture: "res://assets/event_booklet/page-23.jpg",
        description: "\u53D7\u5F71\u97FF\u76EE\u6A19\u5305\u62EC\u7FA9\u5927\u5229\u5916\u4EA4\u90E8\u7DB2\u7AD9\uFF0C\u4EE5\u53CA\u7C73\u862D\u7684Malpensa\u8207Linate\u6A5F\u5834\u7DB2\u7AD9\u3002\u653B\u64CA\u8005\u900F\u904E\u5927\u91CF\u9023\u7DDA\u8ACB\u6C42\u585E\u6EFF\u7DB2\u7AD9\u8CC7\u6E90\uFF0C\u4F7F\u90E8\u5206\u7DB2\u7AD9\u4E00\u5EA6\u7121\u6CD5\u6B63\u5E38\u958B\u555F\uFF0C\u6C11\u773E\u4E5F\u7121\u6CD5\u9806\u5229\u67E5\u8A62\u822A\u73ED\u8CC7\u8A0A\u3002"
      },
      event_024: {
        page: 24,
        card_title: "\u8CFD\u666E\u52D2\u65AF\u653F\u5E9C\u5165\u53E3\u7DB2\u7AD9\u906D DDoS \u653B\u64CA\uFF082024\uFF09",
        texture: "res://assets/event_booklet/page-24.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u5927\u91CF\u7DB2\u8DEF\u6D41\u91CF\u8207\u9023\u7DDA\u8ACB\u6C42\uFF0C\u8A66\u5716\u8B93\u653F\u5E9C\u7DB2\u7AD9\u7121\u6CD5\u6B63\u5E38\u63D0\u4F9B\u670D\u52D9\u3002\u653B\u64CA\u671F\u9593\uFF0C\u653F\u5E9C\u4E3B\u8981\u5165\u53E3\u7DB2\u7AD9\u66FE\u77ED\u66AB\u53D7\u5230\u5F71\u97FF\u7D04\u6578\u5206\u9418\uFF0C\u4F46\u5176\u4ED6\u653F\u5E9C\u7DB2\u7AD9\u8207\u7DDA\u4E0A\u670D\u52D9\u4E26\u672A\u53D7\u5230\u660E\u986F\u5F71\u97FF\u3002"
      },
      event_025: {
        page: 25,
        card_title: "BlackTech \u4F9B\u61C9\u93C8\u8207\u8DEF\u7531\u5668\u653B\u64CA\uFF082023\uFF09",
        texture: "res://assets/event_booklet/page-25.jpg",
        description: "\u7F8E\u570B\u8207\u65E5\u672C\u8CC7\u5B89\u6A5F\u69CB\u516C\u958B\u63ED\u9732 BlackTech \u7684\u9577\u671F\u7DB2\u8DEF\u653B\u64CA\u6D3B\u52D5\uFF0C\u653B\u64CA\u8005\u6703\u5148\u5165\u4FB5\u4F01\u696D\u6D77\u5916\u5206\u516C\u53F8\u6216\u8F03\u5F31\u7684\u7DB2\u8DEF\u74B0\u5883\uFF0C\u518D\u5229\u7528\u88AB\u63A7\u5236\u7684\u8DEF\u7531\u5668\u4F5C\u70BA\u8DF3\u677F\uFF0C\u9032\u4E00\u6B65\u9032\u5165\u4F01\u696D\u7E3D\u90E8\u6216\u5176\u4ED6\u5167\u90E8\u7DB2\u8DEF\u3002"
      },
      event_026: {
        page: 26,
        card_title: "Flame \u9593\u8ADC\u60E1\u610F\u7A0B\u5F0F\u4E8B\u4EF6\uFF082010\uFF09",
        texture: "res://assets/event_booklet/page-26.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528 Microsoft \u6191\u8B49\u6A5F\u5236\u7684\u5F31\u9EDE \uFF0C \u628AFlame\u507D\u88DD\u6210\u53EF\u4FE1\u4EFB\u7684Windows\u66F4\u65B0\uFF0C\u5728\u540C\u4E00\u7DB2\u8DEF\u4E2D\u7684\u96FB\u8166\u9593\u6563\u64AD\uFF0C\u611F\u67D3\u5F8CFlame\u6703\u5077\u53D6\u6587\u4EF6\uFF0C\u751A\u81F3\u900F\u904E\u9EA5\u514B\u98A8\u7ACA\u807D\uFF0C\u518D\u5C07\u8CC7\u6599\u50B3\u7D66\u653B\u64CA\u8005\uFF0C\u9020\u6210\u654F\u611F\u8CC7\u8A0A\u5916\u6D29\u3002Microsoft\u96A8\u5F8C\u64A4\u92B7\u76F8\u95DC\u6191\u8B49\u4E26\u767C\u5E03\u5B89\u5168\u66F4\u65B0\uFF0C\u963B\u64CB\u9019\u7A2E\u5192\u5145\u66F4\u65B0\u7684\u653B\u64CA\u3002"
      },
      event_027: {
        page: 27,
        card_title: "WD My Book Live NAS \u906D\u9060\u7AEF\u6E05\u9664\u8CC7\u6599\uFF082021\uFF09",
        texture: "res://assets/event_booklet/page-27.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528 WD My Book Live \u7684\u9060\u7AEF\u7A0B\u5F0F\u57F7\u884C\u6F0F\u6D1E\uFF0C\u4EE5\u53CA\u4E0D\u9700\u8981\u8EAB\u5206\u9A57\u8B49\u7684\u6062\u5FA9\u539F\u5EE0\u8A2D\u5B9A\u529F\u80FD\uFF0C\u5F9E\u7DB2\u8DEF\u9060\u7AEF\u63A7\u5236NAS\uFF0C\u4E26\u57F7\u884C\u6062\u5FA9\u539F\u5EE0\u8A2D\u5B9A\u6307\u4EE4\u3002\u7D50\u679C\u5C0E\u81F4\u5927\u91CF\u4F7F\u7528\u8005\u7684NAS\u88AB\u9060\u7AEF\u6E05\u9664\uFF0C\u5132\u5B58\u5176\u4E2D\u7684\u7167\u7247\u3001\u6587\u4EF6\u8207\u5176\u4ED6\u8CC7\u6599\u4E5F\u4E00\u4F75\u6D88\u5931\u3002"
      },
      event_028: {
        page: 28,
        card_title: "Amazon \u54E1\u5DE5\u806F\u7D61\u8CC7\u6599\u5916\u6D29\uFF082024\uFF09",
        texture: "res://assets/event_booklet/page-28.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528Amazon\u7B2C\u4E09\u65B9\u670D\u52D9\u4F9B\u61C9\u5546\u6240\u4F7F\u7528\u7684MOVEit Transfer\u6F0F\u6D1E\uFF0C\u53D6\u5F97\u4F9B\u61C9\u5546\u7CFB\u7D71\u4E2D\u7684 Amazon \u54E1\u5DE5\u8CC7\u6599 \u3002 \u5916\u6D29\u8CC7\u6599\u5305\u542B\u54E1\u5DE5\u59D3\u540D\u3001\u516C\u53F8\u96FB\u5B50\u90F5\u4EF6\u3001\u96FB\u8A71\u5206\u6A5F\u8207\u8FA6\u516C\u5730\u9EDE\u7B49\u806F\u7D61\u8CC7\u8A0A\uFF0C\u9020\u6210\u5927\u91CF\u54E1\u5DE5\u8CC7\u6599\u5916\u6D29\u3002"
      },
      event_029: {
        page: 29,
        card_title: "IMF Email \u5E33\u865F\u906D\u5165\u4FB5\uFF082024\uFF09",
        texture: "res://assets/event_booklet/page-29.jpg",
        description: "\u653B\u64CA\u8005\u5148\u53D6\u5F97IMF\u90E8\u5206\u54E1\u5DE5\u7684\u96FB\u5B50\u90F5\u4EF6\u5E33\u865F\u5B58\u53D6\u6B0A\u9650\uFF0C\u518D\u767B\u5165\u9019\u4E9B\u5E33\u865F\uFF0C\u67E5\u770B\u5E33\u865F\u4E2D\u7684\u96FB\u5B50\u90F5\u4EF6\u8207\u76F8\u95DC\u8CC7\u8A0A\u3002\u6700\u7D42\u5171\u670911\u500B\u96FB\u5B50\u90F5\u4EF6\u5E33\u865F\u906D\u5230\u5165\u4FB5\uFF0C\u9020\u6210\u5E33\u865F\u5167\u8CC7\u8A0A\u53EF\u80FD\u88AB\u672A\u6388\u6B0A\u5B58\u53D6\u3002"
      },
      event_030: {
        page: 30,
        card_title: "Booking.com \u5BA2\u6236\u8CC7\u6599\u906D\u672A\u6388\u6B0A\u5B58\u53D6\uFF082026\uFF09",
        texture: "res://assets/event_booklet/page-30.jpg",
        description: "\u653B\u64CA\u8005\u900F\u904E\u7B2C\u4E09\u65B9\u76F8\u95DC\u7CFB\u7D71\u53D6\u5F97\u672A\u6388\u6B0A\u7684\u5B58\u53D6\u6B0A\u9650\uFF0C\u9032\u4E00\u6B65\u67E5\u770B\u90E8\u5206\u65C5\u5BA2\u7684\u8A02\u623F\u8CC7\u6599\u3002Booking.com \u767C\u73FE\u7570\u5E38\u5F8C\u9650\u5236\u76F8\u95DC\u5B58\u53D6\u6B0A\u9650\uFF0C\u4E26\u63A1\u53D6\u63AA\u65BD\u4FDD\u8B77\u53D7\u5F71\u97FF\u7684\u5BA2\u6236\u8CC7\u6599\u3002"
      },
      event_031: {
        page: 31,
        card_title: "Burger King \u5B98\u65B9 Twitter \u5E33\u865F\u906D\u99ED\uFF082013\uFF09",
        texture: "res://assets/event_booklet/page-31.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 Burger King \u5B98\u65B9 Twitter \u5E33\u865F\u7684\u63A7\u5236\u6B0A\u5F8C\uFF0C\u4FEE\u6539\u5E33\u865F\u540D\u7A31\u3001\u982D\u50CF\u8207\u5916\u89C0\uFF0C\u4F7F\u5E33\u865F\u770B\u8D77\u4F86\u50CF\u662F\u7AF6\u722D\u5C0D\u624BMcDonald's\u7684\u5B98\u65B9\u5E33\u865F \u3002 \u63A5\u8457\u767C\u5E03 \u300C Burger King \u5DF2\u88ABMcDonald's \u6536\u8CFC\u300D\u7B49\u5047\u6D88\u606F\uFF0C\u9020\u6210\u5B98\u65B9\u5E33\u865F\u906D\u5230\u6FEB\u7528\u3002"
      },
      event_032: {
        page: 32,
        card_title: "British Army Twitter\uFF0FYouTube \u5E33\u865F\u906D\u5165\u4FB5\uFF082022\uFF09",
        texture: "res://assets/event_booklet/page-32.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 British Army \u5B98\u65B9 Twitter \u8207YouTube\u5E33\u865F\u7684\u63A7\u5236\u6B0A\u5F8C\uFF0C\u4FEE\u6539\u5E33\u865F\u540D\u7A31\u8207\u5916\u89C0\uFF0C\u4E26\u767C\u5E03NFT\u3001\u52A0\u5BC6\u8CA8\u5E63\u7B49\u8A50\u9A19\u5167\u5BB9\u3002\u653B\u64CA\u8005\u5229\u7528\u5B98\u65B9\u5E33\u865F\u7684\u53EF\u4FE1\u5EA6\u5438\u5F15\u4F7F\u7528\u8005\u9EDE\u64CA\u8207\u53C3\u8207\uFF0C\u9020\u6210\u5B98\u65B9\u793E\u7FA4\u5E33\u865F\u906D\u5230\u6FEB\u7528\u3002"
      },
      event_033: {
        page: 33,
        card_title: "Elmo \u5B98\u65B9 X \u5E33\u865F\u906D\u99ED\uFF082025\uFF09",
        texture: "res://assets/event_booklet/page-33.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97Elmo\u5B98\u65B9 X \u5E33\u865F\u7684\u63A7\u5236\u6B0A\u5F8C\uFF0C\u4FEE\u6539\u5E33\u865F\u5167\u5BB9\u4E26\u767C\u5E03\u5927\u91CF\u8207\u539F\u672C\u5E33\u865F\u7121\u95DC\u7684\u8A0A\u606F\uFF0C\u5305\u62EC\u4EC7\u6068\u6027\u8207\u717D\u52D5\u6027\u8A00\u8AD6\u3002\u5C0E\u81F4\u5927\u91CF\u8FFD\u8E64\u8005\u770B\u5230\u672A\u7D93\u6388\u6B0A\u767C\u5E03\u7684\u4E0D\u7576\u5167\u5BB9\u3002"
      },
      event_034: {
        page: 34,
        card_title: "DOGE.gov \u7DB2\u7AD9\u5167\u5BB9\u88AB\u5916\u90E8\u4FEE\u6539\uFF082025\uFF09",
        texture: "res://assets/event_booklet/page-34.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 DOGE.gov \u7DB2\u7AD9\u7684\u672A\u6388\u6B0A\u5B58\u53D6\u6B0A\u9650\u5F8C\uFF0C\u4FEE\u6539\u7DB2\u7AD9\u539F\u6709\u5167\u5BB9\uFF0C\u5C07\u653B\u64CA\u8005\u81EA\u884C\u88FD\u4F5C\u7684\u8A0A\u606F\u653E\u5230\u5B98\u65B9\u7DB2\u7AD9\u4E0A\u3002\u5C0E\u81F4\u8A2A\u5BA2\u9032\u5165\u7DB2\u7AD9\u6642\u770B\u5230\u906D\u7AC4\u6539\u7684\u5167\u5BB9\uFF0C\u5F71\u97FF\u5B98\u65B9\u7DB2\u7AD9\u7684\u53EF\u4FE1\u5EA6\u3002"
      },
      event_035: {
        page: 35,
        card_title: "The Sun\uFF0FSunday Times \u7DB2\u7AD9\u906D\u7AC4\u6539\uFF082014\uFF09",
        texture: "res://assets/event_booklet/page-35.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 The Sun \u8207 The SundayTimes \u7DB2\u7AD9\u76F8\u95DC\u7CFB\u7D71\u7684\u63A7\u5236\u6B0A\u5F8C\uFF0C\u5C07\u539F\u672C\u7684\u65B0\u805E\u5167\u5BB9\u66FF\u63DB\u6210\u653B\u64CA\u8005\u7559\u4E0B\u7684\u653F\u6CBB\u8A0A\u606F\u3002\u5C0E\u81F4\u8B80\u8005\u66AB\u6642\u7121\u6CD5\u6B63\u5E38\u700F\u89BD\u65B0\u805E\u5167\u5BB9\uFF0C\u7DB2\u7AD9\u670D\u52D9\u4E5F\u53D7\u5230\u5F71\u97FF\u3002"
      },
      event_036: {
        page: 36,
        card_title: "Seiko USA \u7DB2\u7AD9\u906D\u7AC4\u6539\uFF082026\uFF09",
        texture: "res://assets/event_booklet/page-36.jpg",
        notice: "\u5E74\u4EFD\u5F85\u6838\u5C0D\uFF1A\u4E8B\u4EF6\u5361\u6A19\u793A 2026\uFF0C\u4ECB\u7D39\u672C\u6A19\u793A 2010\u3002",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 Seiko USA \u7DB2\u7AD9\u7684\u63A7\u5236\u6B0A\u5F8C \uFF0C \u5C07\u7DB2\u7AD9\u90E8\u5206\u9801\u9762\u66FF\u63DB\u6210\u300CHACKED\u300D\u7B49\u653B\u64CA\u8A0A\u606F\uFF0C\u4E26\u7559\u4E0B\u52D2\u7D22\u5167\u5BB9\u3002\u653B\u64CA\u8005\u540C\u6642\u8072\u7A31\u5DF2\u53D6\u5F97\u5BA2\u6236\u8CC7\u6599\uFF0C\u4E26\u5A01\u8105\u516C\u958B\u76F8\u95DC\u8CC7\u8A0A\uFF0C\u4F7F\u7DB2\u7AD9\u5167\u5BB9\u8207\u8CC7\u6599\u5B89\u5168\u53D7\u5230\u5F71\u97FF\u3002"
      },
      event_037: {
        page: 37,
        card_title: "Charles Schwab \u5B98\u7DB2\u8207 App \u906D DDoS\uFF082013\uFF09",
        texture: "res://assets/event_booklet/page-37.jpg",
        description: "\u653B\u64CA\u8005\u5411 Charles Schwab \u7684\u7DB2\u7AD9\u8207App \u5927\u91CF\u767C\u9001\u9023\u7DDA\u8ACB\u6C42\uFF0C\u77ED\u6642\u9593\u5167\u7522\u751F\u9060\u8D85\u904E\u7CFB\u7D71\u6B63\u5E38\u8CA0\u8F09\u7684\u6D41\u91CF\uFF0C\u4F7F\u4F3A\u670D\u5668\u8CC7\u6E90\u88AB\u5927\u91CF\u5360\u7528\u3002\u6B63\u5E38\u4F7F\u7528\u8005\u56E0\u6B64\u96E3\u4EE5\u767B\u5165\u6216\u4F7F\u7528\u76F8\u95DC\u670D\u52D9\uFF0C\u5C0E\u81F4\u90E8\u5206\u7DDA\u4E0A\u670D\u52D9\u66AB\u6642\u7121\u6CD5\u6B63\u5E38\u904B\u4F5C\u3002"
      },
      event_038: {
        page: 38,
        card_title: "Operation Muscular \u8CC7\u6599\u6514\u622A\u4E8B\u4EF6\uFF082012\uFF09",
        texture: "res://assets/event_booklet/page-38.jpg",
        description: "\u7F8E\u570B\u8207\u82F1\u570B\u60C5\u5831\u55AE\u4F4D\u900F\u904E OperationMUSCULAR\uFF0C\u53D6\u5F97 Google \u8207 Yahoo \u8CC7\u6599\u4E2D\u5FC3\u4E4B\u9593\u7684\u7DB2\u8DEF\u50B3\u8F38\u8CC7\u6599\u3002\u653B\u64CA\u8005\u5728\u8CC7\u6599\u4E2D\u5FC3\u4E4B\u9593\u7684\u7DB2\u8DEF\u9023\u7DDA\u4E0A\u9032\u884C\u6514\u622A\uFF0C\u5927\u91CF\u8907\u88FD\u4E26\u53D6\u5F97\u4F7F\u7528\u8005\u8CC7\u6599\uFF0C\u9020\u6210\u8DE8\u7DB2\u8DEF\u50B3\u8F38\u7684\u8CC7\u8A0A\u906D\u672A\u6388\u6B0A\u5B58\u53D6\u8207\u5916\u6D29\u3002"
      },
      event_039: {
        page: 39,
        card_title: "\u6B50\u6D32\u8B70\u6703\u7DB2\u7AD9\u906D DDoS \u653B\u64CA\uFF082022\uFF09",
        texture: "res://assets/event_booklet/page-39.jpg",
        description: "\u653B\u64CA\u8005\u5411\u6B50\u6D32\u8B70\u6703\u7684\u5B98\u65B9\u7DB2\u7AD9\u767C\u52D5\u5927\u91CF\u9023\u7DDA\u8ACB\u6C42\uFF0C\u77ED\u6642\u9593\u5167\u7522\u751F\u5927\u91CF\u7DB2\u8DEF\u6D41\u91CF\uFF0C\u4F7F\u7DB2\u7AD9\u4F3A\u670D\u5668\u7684\u8CC7\u6E90\u88AB\u5FEB\u901F\u6D88\u8017\u3002\u5927\u91CF\u6B63\u5E38\u4F7F\u7528\u8005\u56E0\u6B64\u7121\u6CD5\u9806\u5229\u9023\u7DDA\uFF0C\u5C0E\u81F4\u6B50\u6D32\u8B70\u6703\u7DB2\u7AD9\u66AB\u6642\u7121\u6CD5\u6B63\u5E38\u63D0\u4F9B\u670D\u52D9\u3002"
      },
      event_040: {
        page: 40,
        card_title: "PewDiePie \u5370\u8868\u6A5F\u4E8B\u4EF6\uFF082018\uFF09",
        texture: "res://assets/event_booklet/page-40.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u90E8\u5206\u5370\u8868\u6A5F\u7F3A\u4E4F\u9069\u7576\u5B58\u53D6\u63A7\u5236\u7684\u554F\u984C\uFF0C\u900F\u904E\u7DB2\u8DEF\u627E\u5230\u53EF\u88AB\u9060\u7AEF\u63A7\u5236\u7684\u5370\u8868\u6A5F\uFF0C\u4E26\u5411\u5370\u8868\u6A5F\u767C\u9001\u5217\u5370\u6307\u4EE4\u3002\u5927\u91CF\u5370\u8868\u6A5F\u56E0\u6B64\u81EA\u52D5\u5217\u5370\u652F\u6301PewDiePie \u7684\u8A0A\u606F\uFF0C\u986F\u793A\u51FA\u672A\u6388\u6B0A\u88DD\u7F6E\u53EF\u88AB\u9060\u7AEF\u63A7\u5236\u7684\u5B89\u5168\u98A8\u96AA\u3002"
      },
      event_041: {
        page: 41,
        card_title: "Saudi Aramco\uFF0FShamoon \u7834\u58DE\u6027\u60E1\u610F\u7A0B\u5F0F\u4E8B\u4EF6\uFF082012\uFF09",
        texture: "res://assets/event_booklet/page-41.jpg",
        description: "\u653B\u64CA\u8005\u5148\u5728 Saudi Aramco \u7684\u5167\u90E8\u7DB2\u8DEF\u4E2D\u690D\u5165 Shamoon \u60E1\u610F\u7A0B\u5F0F \uFF0C\u518D\u5229\u7528\u5167\u90E8\u7DB2\u8DEF\u9032\u4E00\u6B65\u5C07\u60E1\u610F\u7A0B\u5F0F\u6563\u64AD\u81F3\u5927\u91CF\u96FB\u8166\u3002Shamoon \u6700\u5F8C\u8986\u5BEB\u53D7\u611F\u67D3\u96FB\u8166\u7684\u8CC7\u6599\uFF0C\u5C0E\u81F4\u7D04 3 \u842C\u53F0\u96FB\u8166\u7121\u6CD5\u6B63\u5E38\u904B\u4F5C \uFF0C \u4F7F SaudiAramco \u7684\u5167\u90E8\u4F5C\u696D\u53D7\u5230\u56B4\u91CD\u5F71\u97FF\u3002"
      },
      event_042: {
        page: 42,
        card_title: "Ring \u5BB6\u7528\u651D\u5F71\u6A5F\u5E33\u865F\u906D\u5165\u4FB5\u4E8B\u4EF6\uFF082019\uFF09",
        texture: "res://assets/event_booklet/page-42.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u4F7F\u7528\u8005\u5728\u5176\u4ED6\u7DB2\u7AD9\u91CD\u8907\u4F7F\u7528\u7684\u5E33\u865F\u8207\u5BC6\u78BC\uFF0C\u900F\u904E\u81EA\u52D5\u5316\u65B9\u5F0F\u5617\u8A66\u767B\u5165 Ring \u5E33\u865F\u3002\u90E8\u5206\u5E33\u865F\u6210\u529F\u906D\u5230\u5165\u4FB5\u5F8C\uFF0C\u653B\u64CA\u8005\u4FBF\u80FD\u9060\u7AEF\u67E5\u770B\u5BB6\u7528\u651D\u5F71\u6A5F\u756B\u9762\uFF0C\u751A\u81F3\u900F\u904E\u651D\u5F71\u6A5F\u8207\u5C4B\u5167\u7684\u4EBA\u4EA4\u8AC7\uFF0C\u9020\u6210\u56B4\u91CD\u7684\u96B1\u79C1\u8207\u5B89\u5168\u554F\u984C\u3002"
      },
      event_043: {
        page: 43,
        card_title: "Cartier \u6709\u9650\u5BA2\u6236\u8CC7\u6599\u906D\u672A\u6388\u6B0A\u5B58\u53D6\uFF082025\uFF09",
        texture: "res://assets/event_booklet/page-43.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 Cartier \u76F8\u95DC\u7CFB\u7D71\u7684\u672A\u6388\u6B0A\u5B58\u53D6\u6B0A\u9650\u5F8C\uFF0C\u9032\u4E00\u6B65\u5B58\u53D6\u90E8\u5206\u5BA2\u6236\u8CC7\u6599\u3002\u906D\u5B58\u53D6\u7684\u8CC7\u8A0A\u53EF\u80FD\u5305\u542B\u5BA2\u6236\u7684\u806F\u7D61\u8207\u5E33\u6236\u76F8\u95DC\u8CC7\u6599\uFF0C\u9020\u6210\u5BA2\u6236\u500B\u4EBA\u8CC7\u8A0A\u9762\u81E8\u5916\u6D29\u98A8\u96AA\u3002"
      },
      event_044: {
        page: 44,
        card_title: "Aura \u8A9E\u97F3\u91E3\u9B5A\u8CC7\u6599\u4E8B\u4EF6\uFF082026\uFF09",
        texture: "res://assets/event_booklet/page-44.jpg",
        description: "\u653B\u64CA\u8005\u5229\u7528\u8A9E\u97F3\u901A\u8A71\u5192\u5145\u53EF\u4FE1\u4EFB\u7684\u4EBA\u54E1\u6216\u670D\u52D9\uFF0C\u8A98\u9A19\u4F7F\u7528\u8005\u63D0\u4F9B\u5E33\u865F\u9A57\u8B49\u8CC7\u8A0A\u6216\u5176\u4ED6\u654F\u611F\u8CC7\u6599\u3002\u53D6\u5F97\u76F8\u95DC\u8CC7\u8A0A\u5F8C\uFF0C\u653B\u64CA\u8005\u4FBF\u80FD\u9032\u4E00\u6B65\u5617\u8A66\u767B\u5165\u4F7F\u7528\u8005\u5E33\u865F\uFF0C\u9020\u6210\u5E33\u865F\u906D\u52AB\u6301\u8207\u500B\u4EBA\u8CC7\u6599\u5916\u6D29\u7684\u98A8\u96AA\u3002"
      },
      event_045: {
        page: 45,
        card_title: "Loblaw \u6709\u9650\u5BA2\u6236\u8CC7\u6599\u5916\u6D29\uFF082026\uFF09",
        texture: "res://assets/event_booklet/page-45.jpg",
        description: "\u653B\u64CA\u8005\u53D6\u5F97 Loblaw \u7CFB\u7D71\u4E2D\u672A\u7D93\u6388\u6B0A\u7684\u5B58\u53D6\u6B0A\u9650\u5F8C \uFF0C \u9032\u4E00\u6B65\u5B58\u53D6\u4E26\u53D6\u5F97\u90E8\u5206\u5BA2\u6236\u8CC7\u6599 \u3002 \u7531\u65BC\u8CC7\u6599\u672A\u53D7\u5230\u9069\u7576\u7684\u6B0A\u9650\u9650\u5236 \uFF0C \u653B\u64CA\u8005\u5F97\u4EE5\u53D6\u5F97\u539F\u672C\u4E0D\u61C9\u5B58\u53D6\u7684\u8CC7\u8A0A\uFF0C\u6700\u7D42\u9020\u6210\u5BA2\u6236\u8CC7\u6599\u5916\u6D29\u3002"
      }
    }
  };

  // web/learning_review.js
  var node = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== void 0) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  var teams = { security: "\u8CC7\u5B89\u9632\u5B88", hacker: "\u99ED\u5BA2\u653B\u64CA" };
  var reasons = { defended: "\u9632\u5B88\u9700\u6C42\u5DF2\u5B8C\u6210", infected: "\u9632\u5B88\u9700\u6C42\u672A\u5B8C\u6210", first_shortage: "\u5148\u884C\u968A\u4F0D\u672A\u5B8C\u6210\u9700\u6C42", response_complete: "\u5F8C\u884C\u968A\u4F0D\u5B8C\u6210\u9700\u6C42", response_shortage: "\u5F8C\u884C\u968A\u4F0D\u672A\u5B8C\u6210\u9700\u6C42" };
  function cardNames(ids = []) {
    const counts = /* @__PURE__ */ new Map();
    for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
    return [...counts].map(([id, count]) => (card_rules_default.technical[id]?.label || "\u672A\u77E5\u6280\u8853\u5361") + (count > 1 ? ` \xD7 ${count}` : "")).join(" / ");
  }
  function eventLesson(id) {
    const rule = card_rules_default.events[id];
    if (!rule) return null;
    return { title: rule.label, description: event_booklet_default.events[id]?.description || "\u6B64\u4E8B\u4EF6\u7684\u80CC\u666F\u8AAA\u660E\u5C1A\u5F85\u88DC\u5145", defense: cardNames(rule.defense), attack: cardNames(rule.attack), score: rule.score };
  }
  function section(parent, title, text) {
    const box = node("section", void 0, "lesson-section");
    box.append(node("h4", title), node("p", text));
    parent.append(box);
  }
  function renderRound(parent, round) {
    const actual = round.round_index > 0, info = round.public_summary || {};
    for (const id of round.event_asset_ids || []) {
      const lesson = eventLesson(id);
      if (!lesson) continue;
      const details = node("details", void 0, "lesson");
      const summary = node("summary", `${actual ? "\u7B2C " + round.round_index + " \u8F2A" : "\u958B\u5C40\u4E8B\u4EF6"}\u3000${lesson.title}`);
      details.append(summary);
      const body = node("div", void 0, "lesson-body");
      details.append(body);
      const image = node("img");
      image.src = `review_media/${id}.webp`;
      image.alt = lesson.title;
      image.loading = "lazy";
      image.width = 210;
      image.height = 360;
      body.append(image);
      const content = node("div", void 0, "lesson-content");
      body.append(content);
      content.append(node("p", actual ? "\u672C\u8F2A\u9047\u5230\u7684\u4E8B\u4EF6" : "\u8D77\u59CB\u684C\u9762\u53C3\u8003\uFF0C\u672A\u8A18\u9304\u6B64\u4E8B\u4EF6\u7684\u56DE\u5408\u5224\u5B9A", "lesson-kicker"));
      section(content, "\u767C\u751F\u4E86\u4EC0\u9EBC", lesson.description);
      section(content, "\u9632\u5B88\u89E3\u6CD5", lesson.defense);
      content.append(node("p", "\u4EE5\u4E0A\u70BA\u5361\u724C\u7684\u57FA\u672C\u9632\u5B88\u9700\u6C42\uFF0C\u540C\u4E00\u6280\u8853\u51FA\u73FE\u591A\u6B21\u4EE3\u8868\u9700\u8981\u591A\u5F35\u3002", "lesson-note"));
      if (actual && info.kind === "learning_review") {
        section(content, "\u672C\u8F2A\u5224\u5B9A", reasons[info.reason] || "\u5DF2\u8A18\u9304");
        const phases = info.defense ? [["\u5718\u968A\u9632\u5B88", info.defense]] : [[`${teams[info.first_team] || "\u5148\u884C\u968A\u4F0D"}\uFF08\u5148\u884C\uFF09`, info.first], [`${teams[info.first_team === "hacker" ? "security" : "hacker"]}\uFF08\u5F8C\u884C\uFF09`, info.response]];
        for (const [title, coverage] of phases) {
          if (!coverage) continue;
          const box = node("section", void 0, "lesson-coverage");
          box.append(node("h4", title));
          box.append(node("p", "\u672C\u8F2A\u9700\u6C42\u3000" + cardNames(coverage.required)));
          box.append(node("p", coverage.missing?.length ? "\u5C1A\u7F3A\u3000" + cardNames(coverage.missing) : "\u2713  \u9700\u6C42\u5DF2\u88DC\u9F4A"));
          if (coverage.substituted?.length) box.append(node("p", "ROOT \u4EE3\u66FF\u3000" + cardNames(coverage.substituted)));
          content.append(box);
        }
        section(content, "\u4E0B\u6B21\u53EF\u4EE5\u600E\u9EBC\u505A", "\u5148\u6838\u5C0D\u4E8B\u4EF6\u9700\u6C42\uFF0C\u518D\u8207\u968A\u53CB\u5206\u914D\u6280\u8853\u5361\u3002\u5C0D\u7167\u4E0A\u65B9\u300C\u5C1A\u7F3A\u300D\u9805\u76EE\uFF0C\u78BA\u8A8D\u662F\u5426\u9700\u8981\u4FDD\u7559\u91CD\u8907\u6280\u8853\u5361\u6216\u4F7F\u7528\u7279\u6B8A\u6548\u679C\u3002");
        content.append(node("p", "\u6B64\u8655\u4FDD\u5B58\u7684\u662F\u672C\u6A5F\u6A21\u64EC\u5224\u5B9A\uFF0C\u4F9B\u5B78\u7FD2\u56DE\u9867\uFF0C\u4E0D\u8A08\u5165\u6B63\u5F0F\u6230\u7E3E\u3002", "lesson-note"));
      }
      parent.append(details);
    }
  }

  // web/chat_icons.js
  var paths = { bot: "M5 7h14v13H5ZM12 3v4M9 11v2M15 11v2M9 17h6M2 11v5M22 11v5", clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 6v6l4 3", play: "m8 4 12 8-12 8Z", crown: "m3 6 5 5 4-7 4 7 5-5-2 14H5Z", chat: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M7 9h10M7 13h6", mic: "M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v4M8 23h8", listen: "M3 14v-3a9 9 0 0 1 18 0v3M3 12h4v8H3ZM17 12h4v8h-4Z", team: "M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 22v-3a7 7 0 0 1 14 0v3M17 3a4 4 0 0 1 0 8M19 15a5 5 0 0 1 3 4v3", all: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM2 12h20M12 2c-6 5-6 15 0 20M12 2c6 5 6 15 0 20", off: "M12 2v10M6 5a9 9 0 1 0 12 0", send: "m3 3 19 9-19 9 4-9Zm4 9h15", close: "m6 6 12 12M6 18 18 6", door: "M14 3H4v18h10M10 12h12m-5-5 5 5-5 5", plus: "M12 4v16M4 12h16", copy: "M8 8h13v13H8ZM16 3H3v13", lock: "M6 10h12v11H6ZM8 10V6a4 4 0 0 1 8 0v4" };
  function icon(name) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    e.setAttribute("viewBox", "0 0 24 24");
    e.setAttribute("aria-hidden", "true");
    e.classList.add("chat-icon");
    const p = document.createElementNS(e.namespaceURI, "path");
    p.setAttribute("d", paths[name] || paths.chat);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.8");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    e.append(p);
    return e;
  }
  function labelIcon(element, name, text) {
    element.replaceChildren(icon(name));
    const span = document.createElement("span");
    span.textContent = text;
    element.append(span);
  }

  // node_modules/.pnpm/unicode-segmenter@0.17.3/node_modules/unicode-segmenter/core.js
  function decodeUnicodeData(data, cats, emit3) {
    let len = data.length, i = 0, j = 0, p = -1;
    let read = () => {
      let n = 0, shift = 0, d;
      do {
        d = parseInt(data[i++], 36);
        n += (d & 15) << shift;
        shift += 4;
      } while (d & 16);
      return n;
    };
    while (i < len) {
      let from = p + 1 + read();
      emit3(from, p = from + read(), cats ? parseInt(cats[j++], 36) : 0);
    }
  }
  function findUnicodeRangeCategory(cp, starts, ends) {
    let lo = 0, hi = starts.length - 1;
    while (lo <= hi) {
      let mid = lo + hi >>> 1, end = ends[mid];
      if (cp < starts[mid]) hi = mid - 1;
      else if (cp > end >>> 5) lo = mid + 1;
      else return end & 31;
    }
    return 0;
  }

  // node_modules/.pnpm/unicode-segmenter@0.17.3/node_modules/unicode-segmenter/_grapheme_data.js
  var grapheme_data = (
    /** @type {UnicodeDataEncoding} */
    "090001000h1v5g2903000hl2v6jh16ng1s210111110o35aa10u2k1g10l6600152113h2010u1q1r5aq3890o13181214r22k3158q2n1000v100h1k20000001207030001160721k171001h1j11610332010010321210090411021c1c02100o301201412230u1130b100h1j116111420120411001100k11l10051001h1j11611142011000321210072411021d0g10r3000000132120090o200200g1j11f2012031213711271t1001o301001000001121371b1f0c101h1l2011001031212000080a1t1001m40400102101600i11t301006c7i601008b6p41r10101041h3d0004115a1j290p3q223000511010100g1501010302003172030c0010016000e0i6v50n40n5tl12ir33s12t11u11cj30100060700010a90t220000l71i20m7203010241000502rd101004k300000006101027050920g3t22bk1300616g209030207u18c1000t10003010501b2o20000102000004g37070101o921c000640602001mcv3rg20000001o16d0c0m1fg6g2h30m10q55f1vm11c0ma0p1a42nc0ne1a090q3314902021204020112030318250105bb1201110i1021i15101131502141b15120511011k1155132040202510201010603060a1f02040104210b1g3290e0e0kn11vs12j11j3040pp12t80g6v1qi2500c0r51ktl7319g21g51gh103040n11010040j51i3f01q1h1d0m27p1a0000cs13200523j200010301010100v140018a4q2501010101c08000i1f12601011g3012215110u1a0001015000pcq181000100011000iji5fvc0u91g5bhg20ie0l94lo6002115303121s12240la1tj23h44tj11t45m4ah33q700000l3ep2021a200t220301012040a0i320j2040007f00100r20c100g3208000011531000s520201036020t900207l1101n311000000321210090a12634b910201l22001051020120011020000e1i520701020000n10h5001050000010000010001re0010323010001r11i520701000001q6000000107l600000230004gg12080001lc62027111n1000411230000000000t820321030030r10090n205001380800501020n2050c0001mc00002000000nc006150000i5l1100600010001q753011160000i441111000000rl11019100000c1h201043102n10ltk1f006eoss2b0202gs94r36si2033ku101m373h50b1rqs4113sli1t22m1uh2435070726u13k92rr7m34h380e0m141egl561g1261114k60ga6nn10t33sv13uf1jf0207150qt16t66pr60n23k6bf1f0e1l29g71c1e029j1n30p11ea0k1028139m16rb2v621122i52213040tf1u3b51n17127c0232041d120819052c28220104060306l5g3l4572g130152cqdl2c3o37a5o27u11c32d9m2cu2191obo57eh9gg1tv3"
  );
  var grapheme_cats = "262122424333333393233393339333333333393393bf3b3b3b3b3f3f3bffff33b3bb33ff3f33b3b3333333bffff3b33bb33f33bffff33b3bb33ff3f33b3bbb333b3ff33b333f33b3b3b3b3333b3bf33b3bb39333b33b33b3b3b333b333333b3b33333f3b33b3ffb3f3fff3f3b33f35dc33333f3b3b3b33323333b3bb3b33b3fb3b3333b33333bff3b3f33bfb3b3ff3b3b3b3b3b333b333b3323e224423444444444444444444444444444444444444444444444444444444444444444444444444444444433334433333333b3b3bb33333b353bff3b3b3b3f3ff3b3b333bfff3f33333fb3bb3fb3b3bb33232333f333fff333333333b3b3333bb3b39393f3b3fbf33bb3b393b3b3b3333b33b33b3bbb33b33ffff3b3333bb3933b3b3b333b3b3b3b3b33b3b3b33b3b3b33b3b33b33b3b3b3fffff3bb39b9b3b33b3bf3f3b33f3b3f93b33b3b3bb33b33b3b3b3333393b3b3b33b39bffb3b332333b333dd3b3333233332333333333333333333333333333444444444444a4444444444444344444444444444444444444444444444444444444444";
  var grapheme_pairs = "0001000000010010000000100000000000000000000000000001000000010018000100000001001000010101100101100000000000000000000100000001111000010000000110101001110111111111000100000021001000010000000100100001000000011010000100000001111000014000000100180001000000010010";

  // node_modules/.pnpm/unicode-segmenter@0.17.3/node_modules/unicode-segmenter/grapheme.js
  var T0 = new Uint8Array(12448);
  var T1 = new Uint8Array(1440);
  var T2 = new Uint8Array(2816);
  var TAIL_S;
  var TAIL_E;
  {
    let fill = (t, lo, from, to, cat2) => {
      let end = to - lo + 1, len = t.length;
      if (end > 0 && from - lo < len) {
        t.fill(cat2, from > lo ? from - lo : 0, end > len ? len : end);
      }
    };
    let starts = new Uint32Array(320), ends = new Uint32Array(320), n = 0;
    decodeUnicodeData(grapheme_data, grapheme_cats, (from, to, cat2) => {
      fill(T0, 0, from, to, cat2);
      fill(T1, 42592, from, to, cat2);
      fill(T2, 126976, from, to, cat2);
      if (to >= 65040 && !(from >= 126976 && to <= 129791)) {
        starts[n] = from;
        ends[n++] = to << 5 | cat2;
      }
    });
    TAIL_S = starts.slice(0, n);
    TAIL_E = ends.slice(0, n);
  }
  function cat(cp) {
    if (cp < 12448) return T0[cp];
    if (cp < 42592) return cp === 12951 || cp === 12953 ? 4 : 0;
    if (cp < 44032) return T1[cp - 42592];
    if (cp < 55204) return (cp - 44032) % 28 ? 8 : 7;
    if (cp >= 126976 && cp < 129792) return T2[cp - 126976];
    if (cp >>> 4 === 4064) return 3;
    return catRare(cp);
  }
  function catRare(cp) {
    if (cp < 57344) {
      if (cp <= 55238) return cp >= 55216 ? 13 : 0;
      return cp >= 55243 && cp <= 55291 ? 12 : 0;
    }
    if (cp < 65024) return cp === 64286 ? 3 : 0;
    if (cp >= 917504) {
      if (cp > 921599) return 0;
      return cp >= 917536 && cp < 917632 || cp >= 917760 && cp < 918e3 ? 3 : 2;
    }
    return findUnicodeRangeCategory(cp, TAIL_S, TAIL_E);
  }
  var PAIR = Uint8Array.from(grapheme_pairs);
  function isLinker(cp) {
    return cp === 2381 || cp === 2509 || cp === 2765 || cp === 2893 || cp === 3149 || cp === 3405 || cp === 4153 || cp === 6098 || cp === 6752 || cp === 6980 || cp === 7083 || cp === 43456 || cp === 43766 || cp === 68159 || cp === 69939 || cp === 70608 || cp === 71998 || cp === 72263 || cp === 72345 || cp === 73538;
  }
  function nextExtend(st, cp) {
    if (cp === 8204) return st & 21;
    if (st & 8 || isLinker(cp)) return st & 21 | 40;
    return st & 21 | 32;
  }
  function nextState(st, c, cp) {
    if (c === 3) return st & 32 ? nextExtend(st, cp) : st & 21;
    if (c === 4) return 17;
    if (c === 10) return st & 2 ^ 3;
    if (c === 14) return (st & 16) >> 2 | st & 41;
    if (c === 15) return 33;
    return 1;
  }
  function countGraphemes(input2) {
    let len = input2.length;
    if (len === 0) return 0;
    let cp = (
      /** @type {number} */
      input2.codePointAt(0)
    );
    let cursor = cp > 65535 ? 2 : 1;
    let catBefore = cat(cp);
    let st = nextState(1, catBefore, cp);
    let count = 1;
    while (cursor < len) {
      cp = /** @type {number} */
      input2.codePointAt(cursor);
      let catAfter = cat(cp);
      let boundary = !(st & PAIR[catBefore << 4 | catAfter]);
      st = nextState(st, catAfter, cp);
      if (boundary) count += 1;
      cursor += cp > 65535 ? 2 : 1;
      catBefore = catAfter;
    }
    return count;
  }

  // shared/chat_text.js
  var MAX_CHARACTERS = 300;
  var countCharacters = (text) => countGraphemes(text);
  function messageText(value) {
    if (typeof value !== "string" || value.length > 12e3) throw new Error("\u8A0A\u606F\u683C\u5F0F\u932F\u8AA4");
    const text = value.replace(/\r\n?/g, "\n").trim();
    if (!text || !/[^\s\u200B-\u200F\u2060\uFEFF]/u.test(text)) throw new Error("\u4E0D\u80FD\u50B3\u9001\u7A7A\u767D\u8A0A\u606F");
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u.test(text)) throw new Error("\u8A0A\u606F\u5305\u542B\u4E0D\u652F\u63F4\u7684\u63A7\u5236\u5B57\u5143");
    if (countCharacters(text) > MAX_CHARACTERS) throw new Error("\u6BCF\u5247\u6700\u591A 300 \u500B\u5B57\u5143");
    return text;
  }

  // web/chat_state.js
  var ChatState = class {
    constructor() {
      this.room = null;
      this.open = false;
      this.visible = true;
      this.channel = "all";
      this.mic = "off";
      this.listen = "off";
      this.sound = false;
      this.reset();
    }
    reset() {
      this.logs = { all: [], team: [] };
      this.drafts = { all: "", team: "" };
      this.unread = { all: 0, team: 0 };
      this.bottom = { all: true, team: true };
      this.failures = { all: null, team: null };
      this.errors = { all: "", team: "" };
      this.cursor = 0;
      this.channel = "all";
    }
    setRoom(room) {
      const old = this.room;
      if (!old || old.id !== room.id || old.match !== room.match) this.reset();
      else if (old.me.scope !== room.me.scope) {
        this.logs.team = [];
        this.drafts.team = "";
        this.unread.team = 0;
        this.failures = { all: null, team: null };
        this.errors.team = "";
        this.bottom.team = true;
      }
      if (room.mode === "game2" && room.me.team && (!old || old.me.team !== room.me.team || old.match !== room.match)) this.channel = "team";
      if (!room.me.team || room.mode === "game1") this.channel = "all";
      if (old?.mode !== room.mode) {
        this.mic = "off";
        this.listen = "off";
      }
      this.room = room;
    }
    leave() {
      this.room = null;
      this.reset();
      this.mic = "off";
      this.listen = "off";
    }
    select(channel) {
      if (channel === "team" && (!this.room?.me.team || this.room.mode !== "game2")) return false;
      this.channel = channel;
      this.bottom[channel] = true;
      this.unread[channel] = 0;
      return true;
    }
    receive(message) {
      if (!this.room || !["all", "team"].includes(message.channel) || message.channel === "team" && !this.room.me.team) return false;
      const list = this.logs[message.channel];
      if (list.some((m) => m.id === message.id)) return false;
      list.push(message);
      list.sort((a, b) => a.seq - b.seq);
      if (list.length > 200) list.splice(0, list.length - 200);
      if (message.sender !== this.room.me.id && !(this.open && this.visible && this.channel === message.channel && this.bottom[message.channel])) this.unread[message.channel] = Math.min(200, this.unread[message.channel] + 1);
      return true;
    }
    packet(id) {
      if (!this.room) throw new Error("\u8ACB\u5148\u52A0\u5165\u623F\u9593");
      return { id, text: messageText(this.drafts[this.channel]), channel: this.channel, scope: this.room.me.scope, match: this.room.match };
    }
    current(roomId, packet) {
      return this.room?.id === roomId && this.room.match === packet.match && this.room.me.scope === packet.scope;
    }
  };
  function shouldSend(event, composing2) {
    return event.key === "Enter" && !event.shiftKey && !event.isComposing && !composing2 && event.keyCode !== 229;
  }

  // web/chat.js
  var model = new ChatState();
  var callback = null;
  var identity = null;
  var guestToken = "";
  var epoch = 0;
  var timer = null;
  var polling = false;
  var composing = false;
  var compositionEnded = 0;
  var gameMode = "game1";
  var busy = false;
  var mutedByOverlay = false;
  var inGame = false;
  var sending = false;
  var lastBearer = "";
  var lastUnread = -1;
  var startedMatch = "";
  var node2 = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text !== void 0) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  var root2 = node2("aside", void 0, "chat-root");
  root2.id = "chat-root";
  root2.hidden = true;
  root2.setAttribute("aria-label", "\u623F\u9593\u6587\u5B57\u8207\u8A9E\u97F3\u804A\u5929");
  var toggle = node2("button", "\u804A\u5929", "chat-toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  root2.append(toggle);
  var panel = node2("section", void 0, "chat-panel");
  panel.hidden = true;
  root2.append(panel);
  var header = node2("header");
  header.append(node2("strong", "\u684C\u908A\u804A\u804A"));
  var close2 = node2("button", "\u6536\u5408");
  close2.type = "button";
  header.append(close2);
  panel.append(header);
  var status = node2("p", "\u52A0\u5165\u623F\u9593\uFF0C\u548C\u540C\u684C\u73A9\u5BB6\u804A\u804A\u3002", "chat-status");
  status.setAttribute("role", "status");
  panel.append(status);
  var roomBadge = node2("div", "", "chat-room-badge");
  panel.append(roomBadge);
  var joinArea = node2("div", void 0, "chat-connect");
  var mode = { value: "game1" };
  var capacity = node2("select");
  capacity.setAttribute("aria-label", "\u623F\u9593\u4EBA\u6578");
  for (const [v, t] of [["4:2", "4 \u4EBA\u30002 \u5C0D 2"], ["5:2", "5 \u4EBA\u3000\u8CC7\u5B89 2\uFF0F\u99ED\u5BA2 3"], ["5:3", "5 \u4EBA\u3000\u8CC7\u5B89 3\uFF0F\u99ED\u5BA2 2"], ["6:3", "6 \u4EBA\u30003 \u5C0D 3"]]) {
    const o = node2("option", t);
    o.value = v;
    capacity.append(o);
  }
  capacity.hidden = true;
  joinArea.append(capacity);
  var create = node2("button", "\u5EFA\u7ACB\u623F\u9593", "room-primary");
  labelIcon(create, "plus", "\u5EFA\u7ACB\u623F\u9593");
  joinArea.append(create);
  joinArea.append(node2("div", "\u6216\u7528\u623F\u865F\u52A0\u5165", "room-divider"));
  var code = node2("input");
  code.placeholder = "\u8F38\u5165\u623F\u865F";
  code.setAttribute("aria-label", "\u623F\u865F");
  code.maxLength = 10;
  joinArea.append(code);
  var join = node2("button", "\u52A0\u5165\u623F\u9593");
  labelIcon(join, "door", "\u52A0\u5165\u623F\u9593");
  joinArea.append(join);
  var roomTools = node2("details");
  roomTools.append(node2("summary", "\u623F\u9593\u8207\u6210\u54E1"));
  panel.append(roomTools);
  var roomInfo = node2("div");
  roomTools.append(roomInfo);
  var draw = node2("button", "\u62BD\u53D6\u9663\u71DF");
  var restart = node2("button", "\u5168\u623F\u958B\u59CB\u65B0\u5C0D\u5C40");
  var leave = node2("button", "\u96E2\u958B\u623F\u9593");
  roomTools.append(leave);
  var voice = node2("section", void 0, "chat-voice");
  panel.append(voice);
  var voiceHeading = node2("div", void 0, "chat-voice-heading");
  voiceHeading.append(node2("strong", "\u8A9E\u97F3"), node2("span", "\u5C1A\u672A\u63A5\u901A", "chat-unavailable"));
  voice.append(voiceHeading);
  voice.title = "\u8A9E\u97F3\u5A92\u9AD4\u5C1A\u672A\u63A5\u901A\u3002\u9019\u4E9B\u662F\u7368\u7ACB\u8A2D\u5B9A\uFF0C\u6587\u5B57\u804A\u5929\u53EF\u4F7F\u7528\u3002";
  function selectVoice(title, field, symbol) {
    const row = node2("div", void 0, "chat-voice-row");
    const label = node2("span", void 0, "chat-voice-label");
    labelIcon(label, symbol, title);
    const group = node2("div", void 0, "chat-voice-options");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", title);
    row.append(label, group);
    voice.append(row);
    return group;
  }
  var mic = selectVoice("\u9EA5\u514B\u98A8", "mic", "mic");
  var listen = selectVoice("\u6536\u807D", "listen", "listen");
  var tabs = node2("div", void 0, "chat-tabs");
  tabs.setAttribute("role", "tablist");
  panel.append(tabs);
  var team = node2("button", "\u968A\u4F0D\u804A\u5929");
  var all = node2("button", "\u5168\u9AD4\u804A\u5929");
  team.setAttribute("role", "tab");
  all.setAttribute("role", "tab");
  tabs.append(team, all);
  var messages = node2("div", void 0, "chat-messages");
  messages.setAttribute("role", "log");
  messages.setAttribute("aria-label", "\u804A\u5929\u8A0A\u606F");
  messages.setAttribute("aria-live", "polite");
  messages.tabIndex = 0;
  panel.append(messages);
  var more = node2("button", "\u6709\u65B0\u8A0A\u606F \u2193", "chat-more");
  more.hidden = true;
  panel.append(more);
  var form = node2("form", void 0, "chat-compose");
  panel.append(form);
  var target = node2("label", "\u50B3\u9001\u81F3\uFF1A\u5168\u9AD4", "chat-target");
  target.htmlFor = "chat-input";
  form.append(target);
  var input = node2("textarea");
  input.id = "chat-input";
  input.rows = 2;
  input.maxLength = 12e3;
  input.placeholder = "\u50B3\u9001\u81F3\uFF1A\u5168\u9AD4";
  input.setAttribute("enterkeyhint", "send");
  input.setAttribute("autocomplete", "off");
  form.append(input);
  var bottom = node2("div", void 0, "chat-compose-bottom");
  var counter = node2("span", "0 / 300");
  var send = node2("button", "\u9001\u51FA");
  send.type = "submit";
  bottom.append(counter, send);
  form.append(bottom);
  var failure = node2("p", "", "chat-error");
  failure.setAttribute("role", "alert");
  form.append(failure);
  var retry = node2("button", "\u91CD\u8A66\u539F\u8A0A\u606F");
  retry.type = "button";
  retry.hidden = true;
  form.append(retry);
  var soundLabel = node2("label", void 0, "chat-sound");
  var sound = node2("input");
  sound.type = "checkbox";
  soundLabel.append(sound, document.createTextNode("\u8A0A\u606F\u63D0\u793A\u97F3"));
  panel.append(soundLabel);
  var voiceSummary = node2("small", "\u9EA5\u514B\u98A8\uFF1A\u95DC\u9589\u3000\u6536\u807D\uFF1A\u95DC\u9589", "chat-help");
  panel.append(voiceSummary);
  labelIcon(close2, "close", "\u6536\u5408");
  labelIcon(send, "send", "\u9001\u51FA");
  labelIcon(leave, "door", "\u96E2\u958B\u623F\u9593");
  document.body.append(root2);
  var gate = node2("section", void 0, "room-gate");
  gate.hidden = true;
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true");
  gate.setAttribute("aria-label", "\u904A\u6232\u623F\u9593");
  var gateCard = node2("div", void 0, "room-gate-card");
  gate.append(gateCard);
  var gateHead = node2("div", void 0, "room-gate-head");
  var gateEyebrow = node2("span", "\u4E00\u8D77\u5165\u5EA7", "room-eyebrow");
  var gateTitle = node2("h2", "\u904A\u6232 1");
  var back = node2("button", "\u8FD4\u56DE\u5927\u5EF3", "room-back");
  labelIcon(back, "close", "\u8FD4\u56DE");
  gateHead.append(gateEyebrow, back);
  gateCard.append(gateHead, gateTitle, node2("p", "\u5EFA\u7ACB\u4E00\u684C\uFF0C\u6216\u8F38\u5165\u670B\u53CB\u7684\u623F\u865F\u3002", "room-subtitle"), joinArea);
  var ready = node2("div", void 0, "room-ready");
  gateCard.append(ready);
  var roomNumber = node2("div", "", "room-number");
  var copy = node2("button", "\u8907\u88FD\u623F\u865F");
  labelIcon(copy, "copy", "\u8907\u88FD\u623F\u865F");
  ready.append(node2("small", "\u623F\u865F"), roomNumber, copy);
  var roster = node2("div", void 0, "room-roster");
  ready.append(roster);
  var enter = node2("button", "\u6E96\u5099\u5165\u5EA7", "room-primary");
  labelIcon(enter, "door", "\u6E96\u5099\u5165\u5EA7");
  ready.append(enter);
  var waitStatus = node2("p", "", "room-wait-status");
  ready.append(waitStatus);
  var stageTime = node2("select");
  stageTime.setAttribute("aria-label", "\u6BCF\u968E\u6BB5\u6642\u9593");
  for (const value of [60, 90, 120]) {
    const o = node2("option", value + " \u79D2");
    o.value = value;
    stageTime.append(o);
  }
  var timeRow = node2("label", void 0, "room-time");
  timeRow.append(icon("clock"), node2("span", "\u6BCF\u968E\u6BB5"), stageTime);
  ready.append(timeRow);
  var startGame = node2("button", "\u958B\u59CB\u904A\u6232", "room-primary");
  labelIcon(startGame, "play", "\u958B\u59CB\u904A\u6232\u8207\u62BD\u9078");
  ready.append(startGame);
  var gateLeave = node2("button", "\u96E2\u958B\u623F\u9593", "room-leave");
  ready.append(gateLeave);
  var gateError = node2("p", "", "chat-error");
  gateError.setAttribute("role", "status");
  gateCard.append(gateError);
  document.body.append(gate);
  function closeGate() {
    gate.hidden = true;
    emit({ type: "focus", active: false });
  }
  function renderGate() {
    if (gate.hidden) return;
    const r = model.room;
    gateTitle.textContent = (r?.mode || mode.value) === "game1" ? "\u904A\u6232 1\u3000\u8CC7\u5B89\u9632\u5B88\u6230" : "\u904A\u6232 2\u3000\u8CC7\u5B89\u653B\u9632\u6230";
    ready.hidden = !r;
    joinArea.hidden = !!r;
    capacity.hidden = mode.value !== "game2";
    if (!r) return;
    const host = r.owner === r.me.id, full = r.members.length === r.capacity;
    gateEyebrow.textContent = r.me.ready ? "\u6E96\u5099\u5BA4" : "\u4E00\u8D77\u5165\u5EA7";
    roomNumber.textContent = r.code;
    roster.replaceChildren(node2("strong", `\u540C\u684C\u73A9\u5BB6 ${r.members.length} / ${r.capacity}`));
    for (let i = 0; i < r.capacity; i++) {
      const m = r.members[i], row = node2("div", void 0, "room-member" + (!m ? " room-empty" : ""));
      row.append(icon(m?.bot ? "bot" : m?.id === r.owner ? "crown" : "team"), node2("span", m ? m.nickname + (m.id === r.me.id ? "\uFF08\u4F60\uFF09" : "") : "\u7B49\u5F85\u52A0\u5165"));
      row.append(node2("small", !m ? "\u958B\u5C40\u6642\u88DC\u5165\u6A5F\u5668\u4EBA" : m.bot ? "\u81EA\u52D5\u64CD\u4F5C" : m.id === r.owner ? "\u623F\u4E3B" : m.ready ? "\u5DF2\u5165\u5EA7" : "\u5DF2\u52A0\u5165"));
      roster.append(row);
    }
    enter.hidden = r.phase === "drawing" ? inGame : !!r.me.ready;
    labelIcon(enter, "door", r.phase === "drawing" ? "\u8FD4\u56DE\u62BD\u9078" : "\u6E96\u5099\u5165\u5EA7");
    startGame.hidden = !host || !r.me.ready || r.phase !== "waiting";
    startGame.disabled = busy;
    labelIcon(startGame, "play", full ? "\u958B\u59CB\u904A\u6232\u8207\u62BD\u9078" : `\u958B\u59CB\u4E26\u88DC\u5165 ${r.capacity - r.members.length} \u4F4D\u6A5F\u5668\u4EBA`);
    stageTime.disabled = !host || r.phase !== "waiting";
    timeRow.hidden = !r.me.ready;
    if (!host || r.phase !== "waiting") stageTime.value = String(r.seconds || 60);
    waitStatus.textContent = r.phase === "drawing" ? "\u904A\u6232\u5DF2\u958B\u59CB" : !full ? host ? "\u53EF\u7E7C\u7E8C\u9080\u8ACB\u670B\u53CB\uFF0C\u4E5F\u53EF\u76F4\u63A5\u958B\u59CB\u4E26\u88DC\u8DB3\u6A5F\u5668\u4EBA" : "\u7B49\u5F85\u623F\u4E3B\u958B\u59CB\uFF0C\u7A7A\u4F4D\u5C07\u7531\u6A5F\u5668\u4EBA\u88DC\u8DB3" : host ? "\u4EBA\u6578\u5DF2\u6EFF\uFF0C\u53EF\u4EE5\u958B\u59CB\u62BD\u9078" : "\u4EBA\u6578\u5DF2\u6EFF\uFF0C\u7B49\u5F85\u623F\u4E3B\u958B\u59CB";
  }
  function launchStartedRoom() {
    const r = model.room;
    if (!callback || !r || r.phase !== "drawing" || startedMatch === r.match) return;
    startedMatch = r.match;
    closeGate();
    setOpen(false);
    emit({ type: "room_started", mode: r.mode, seconds: r.seconds });
  }
  async function openLobby(modeName) {
    setOpen(false);
    gate.hidden = false;
    gateError.textContent = "";
    mode.value = modeName;
    gameMode = modeName;
    if (model.room && model.room.mode !== modeName) await disconnect();
    renderGate();
    renderVoice();
    emit({ type: "focus", active: true });
    back.focus();
  }
  back.onclick = closeGate;
  gateLeave.onclick = () => disconnect();
  enter.onclick = () => {
    if (model.room?.phase === "drawing") {
      closeGate();
      emit({ type: "room_started", mode: model.room.mode, seconds: model.room.seconds });
    } else roomAction("ready").catch(() => {
    });
  };
  startGame.onclick = async () => {
    if (busy) return;
    busy = true;
    renderGate();
    try {
      await roomAction("start", { seconds: Number(stageTime.value) });
    } catch {
    } finally {
      busy = false;
      renderGate();
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(model.room.code);
      copy.lastChild.textContent = "\u5DF2\u8907\u88FD";
    } catch {
      gateError.textContent = "\u8ACB\u9078\u53D6\u4E0A\u65B9\u623F\u865F\u8907\u88FD";
    }
  };
  code.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      connect("join");
    }
  };
  for (const event of ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "wheel", "keydown", "keyup"]) gate.addEventListener(event, (e) => e.stopPropagation());
  function emit(data) {
    callback?.(JSON.stringify(data));
  }
  function error2(message) {
    status.textContent = message;
    if (!gate.hidden) gateError.textContent = message;
  }
  async function credentials() {
    const auth = await identity?.();
    if (!auth) throw new Error("\u8ACB\u5148\u4F7F\u7528 Google \u5E33\u865F\u767B\u5165");
    if (auth.development) {
      if (!guestToken) {
        const result = await fetch("/chat-api/guest", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", signal: AbortSignal.timeout(6e3) });
        const data = await result.json();
        if (!result.ok) throw new Error(data.error || "\u804A\u5929\u670D\u52D9\u672A\u555F\u52D5");
        guestToken = data.token;
      }
      return guestToken;
    }
    if (!auth.token) throw new Error("\u767B\u5165\u5DF2\u904E\u671F\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165");
    return auth.token;
  }
  async function api(path, body, forcedToken) {
    const token = forcedToken || await credentials();
    lastBearer = token;
    let response;
    try {
      response = await fetch("/chat-api" + path, { method: body === void 0 ? "GET" : "POST", headers: { Authorization: "Bearer " + token, ...body === void 0 ? {} : { "Content-Type": "application/json" } }, ...body === void 0 ? {} : { body: JSON.stringify(body) }, signal: AbortSignal.timeout(7e3) });
    } catch {
      throw new Error("\u804A\u5929\u9023\u7DDA\u903E\u6642\u6216\u4E2D\u65B7\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66");
    }
    let value;
    try {
      value = await response.json();
    } catch {
      throw new Error("\u804A\u5929\u670D\u52D9\u672A\u555F\u52D5\u6216\u56DE\u61C9\u932F\u8AA4");
    }
    if (!response.ok) {
      const e = new Error(value.error || "\u8A0A\u606F\u672A\u9001\u9054\uFF0C\u8ACB\u91CD\u8A66");
      e.status = response.status;
      throw e;
    }
    return value;
  }
  function context() {
    if (model.room) emit({ type: "room", room: model.room });
  }
  function install(room) {
    const previousRevision = model.room?.revision;
    if (model.room?.id === room.id && room.revision < model.room.revision) return false;
    const changed = model.room?.me.scope !== room.me.scope || model.room?.match !== room.match || model.room?.id !== room.id;
    model.setRoom(room);
    if (changed) {
      input.value = model.drafts[model.channel];
      renderVoice();
      renderMessages(true);
    }
    renderLabels();
    if (changed || room.revision !== previousRevision) context();
    launchStartedRoom();
    return true;
  }
  async function connect(action) {
    if (busy) return;
    busy = true;
    create.disabled = true;
    join.disabled = true;
    back.disabled = true;
    const ticket = epoch;
    try {
      const [n, security] = capacity.value.split(":").map(Number);
      const response = await api(action === "create" ? "/rooms" : "/join", action === "create" ? { mode: mode.value, capacity: mode.value === "game1" ? 5 : n, securityCount: security } : { code: code.value.trim().toUpperCase() });
      if (ticket !== epoch) return;
      mode.value = response.room.mode;
      gameMode = response.room.mode;
      install(response.room);
      gateError.textContent = "";
      renderGate();
      status.textContent = "\u5DF2\u9023\u7DDA\u3000\u8A0A\u606F\u50C5\u5728\u623F\u9593\u5B58\u7E8C\u671F\u9593\u66AB\u5B58";
      schedule(0);
    } catch (e) {
      error2(e.message);
    } finally {
      busy = false;
      back.disabled = false;
      renderLabels();
    }
  }
  function schedule(ms = model.room?.game ? 350 : 800) {
    clearTimeout(timer);
    if (model.room) timer = setTimeout(poll, ms);
  }
  async function poll() {
    if (polling || !model.room) return;
    polling = true;
    const ticket = epoch, id = model.room.id;
    try {
      const known = model.room.game;
      const suffix = known ? `&match=${model.room.match}&version=${known.version}` : "";
      const result = await api(`/rooms/${id}/events?cursor=${model.cursor}${suffix}`);
      if (ticket !== epoch || model.room?.id !== id) return;
      if (result.room.gameVersion !== void 0) {
        if (result.room.match !== model.room.match || result.room.gameVersion !== model.room.game?.version) return;
        result.room.game = model.room.game;
        if (result.room.revision === model.room.revision) emit({ type: "clock", remaining: result.room.remaining });
      }
      if (!install(result.room)) return;
      let changed = false, notification = false;
      for (const message of result.messages) {
        const fresh = model.receive(message);
        changed = changed || fresh;
        notification = notification || fresh && message.sender !== model.room.me.id;
      }
      model.cursor = result.cursor;
      if (changed) renderMessages();
      renderLabels();
      status.textContent = "\u5DF2\u9023\u7DDA\u3000" + model.room.me.nickname;
      if (notification && model.sound) ding();
    } catch (e) {
      if (ticket !== epoch) return;
      error2("\u804A\u5929\u672A\u540C\u6B65\uFF1A" + e.message);
      if ([401, 403, 404].includes(e.status)) {
        clearLocal();
        error2("\u9023\u7DDA\u8CC7\u683C\u5DF2\u5931\u6548\uFF0C\u8ACB\u91CD\u65B0\u52A0\u5165\u623F\u9593");
      }
    } finally {
      polling = false;
      schedule();
    }
  }
  function clearLocal() {
    startedMatch = "";
    epoch++;
    clearTimeout(timer);
    model.leave();
    input.value = "";
    renderVoice();
    renderMessages(true);
    renderLabels();
    emit({ type: "left" });
  }
  async function disconnect() {
    const id = model.room?.id, token = guestToken || lastBearer;
    clearLocal();
    if (id && token) try {
      await api(`/rooms/${id}/leave`, {}, token);
    } catch {
      error2("\u672C\u6A5F\u5DF2\u96E2\u623F\u3002\u4F3A\u670D\u5668\u5C07\u65BC\u65B7\u7DDA\u671F\u9650\u6E05\u9664\u8CC7\u683C");
    }
  }
  function clearIdentity() {
    disconnect();
    guestToken = "";
    lastBearer = "";
    root2.hidden = true;
    closeGate();
    setOpen(false);
  }
  async function roomAction(action, body = {}) {
    if (!model.room) return;
    const ticket = epoch, id = model.room.id;
    try {
      const response = await api(`/rooms/${id}/${action}`, body);
      if (ticket !== epoch || model.room?.id !== id) return;
      install(response.room);
      schedule(0);
    } catch (e) {
      error2(e.message);
      throw e;
    }
  }
  async function transmit(packet) {
    const id = model.room?.id;
    if (!id || sending) return;
    const ticket = epoch;
    sending = true;
    send.disabled = true;
    failure.textContent = "\u50B3\u9001\u4E2D\u2026\uFF08\u5C1A\u672A\u78BA\u8A8D\uFF09";
    try {
      const response = await api(`/rooms/${id}/send`, packet);
      if (ticket !== epoch || !model.current(id, packet)) return;
      model.receive(response.message);
      model.failures[packet.channel] = null;
      if (model.drafts[packet.channel].trim() === packet.text) {
        model.drafts[packet.channel] = "";
        if (model.channel === packet.channel) input.value = "";
      }
      renderMessages();
      renderLabels();
    } catch (e) {
      if (ticket !== epoch || !model.current(id, packet)) return;
      model.failures[packet.channel] = { packet, error: e.message };
      renderLabels();
    } finally {
      sending = false;
      renderLabels();
    }
  }
  function submit() {
    if (composing || Date.now() - compositionEnded < 80 || send.disabled) return;
    try {
      const packet = model.packet(crypto.randomUUID());
      const previous = model.failures[packet.channel]?.packet;
      transmit(previous && previous.text === packet.text && previous.scope === packet.scope && previous.match === packet.match ? previous : packet);
    } catch (e) {
      model.errors[model.channel] = e.message;
      renderLabels();
    }
  }
  function select(channel) {
    model.drafts[model.channel] = input.value;
    if (!model.select(channel)) return;
    input.value = model.drafts[channel];
    renderMessages(true);
    renderLabels();
  }
  function setOpen(value) {
    model.open = value;
    panel.hidden = !value;
    toggle.hidden = value;
    toggle.setAttribute("aria-expanded", String(value));
    document.body.classList.toggle("chat-docked", value && !root2.hidden && !mutedByOverlay);
    if (value && model.bottom[model.channel]) model.unread[model.channel] = 0;
    renderMessages();
    renderLabels();
    window.dispatchEvent(new Event("resize"));
    emit({ type: "focus", active: false });
  }
  function renderVoice() {
    const g = model.room?.mode || gameMode;
    for (const [element, key] of [[mic, "mic"], [listen, "listen"]]) {
      element.replaceChildren();
      if (model[key] === "team" && !model.room?.me.team) model[key] = "off";
      for (const [v, t, symbol] of g === "game1" ? [["all", "\u958B\u555F", key === "mic" ? "mic" : "listen"], ["off", "\u95DC\u9589", "off"]] : [["team", "\u968A\u4F0D", "team"], ["all", "\u5168\u9AD4", "all"], ["off", "\u95DC\u9589", "off"]]) {
        const option = node2("button");
        option.type = "button";
        labelIcon(option, symbol, t);
        option.title = (key === "mic" ? "\u9EA5\u514B\u98A8\uFF1A" : "\u6536\u807D\uFF1A") + t + "\uFF08\u8A9E\u97F3\u5C1A\u672A\u63A5\u901A\uFF09";
        option.setAttribute("aria-label", (key === "mic" ? "\u9EA5\u514B\u98A8\uFF1A" : "\u6536\u807D\uFF1A") + t);
        option.setAttribute("aria-pressed", String(model[key] === v));
        option.disabled = v === "team" && !model.room?.me.team;
        option.onclick = () => {
          model[key] = v;
          renderVoice();
          renderLabels();
        };
        element.append(option);
      }
    }
  }
  function renderLabels() {
    const r = model.room;
    joinArea.hidden = !!r;
    roomTools.hidden = !r;
    renderGate();
    roomBadge.textContent = r ? `${r.mode === "game1" ? "\u904A\u6232 1" : "\u904A\u6232 2"}\u3000\u623F\u865F ${r.code}\u3000${r.members.length}/${r.capacity} \u4EBA` : "";
    root2.classList.toggle("is-playing", inGame);
    toggle.hidden = model.open || !r || inGame;
    if (r) {
      roomInfo.textContent = `\u623F\u9593 ${r.code}\u3000${r.mode === "game1" ? "\u904A\u6232 1" : "\u904A\u6232 2"}\u3000${r.members.length}/${r.capacity} \u4EBA
` + r.members.map((m) => `${m.nickname}${m.id === r.me.id ? "\uFF08\u4F60\uFF09" : ""}\u3000${r.mode === "game1" ? "\u73A9\u5BB6" : { security: "\u8CC7\u5B89\u5718\u968A", hacker: "\u99ED\u5BA2\u5718\u968A" }[m.team] || "\u5C1A\u672A\u5206\u968A"}`).join("\n");
    }
    draw.hidden = !r || r.mode !== "game2" || !!r.me.team;
    restart.hidden = !r || r.owner !== r.me.id;
    const g = r?.mode || gameMode;
    team.hidden = g === "game1";
    team.disabled = !r?.me.team;
    labelIcon(team, "team", !r?.me.team ? "\u5206\u968A\u5F8C\u958B\u653E" : `\u968A\u4F0D${model.unread.team ? " (" + model.unread.team + ")" : ""}`);
    labelIcon(all, "all", `\u5168\u9AD4${model.unread.all ? " (" + model.unread.all + ")" : ""}`);
    team.setAttribute("aria-selected", String(model.channel === "team"));
    all.setAttribute("aria-selected", String(model.channel === "all"));
    target.textContent = model.channel === "team" ? "\u50B3\u9001\u81F3\uFF1A\u968A\u4F0D\u3000\u50C5\u9650\u968A\u53CB" : "\u50B3\u9001\u81F3\uFF1A\u5168\u9AD4\u3000\u540C\u623F\u6240\u6709\u73A9\u5BB6\u53EF\u898B";
    input.placeholder = model.channel === "team" ? "\u50B3\u9001\u81F3\uFF1A\u968A\u4F0D" : "\u50B3\u9001\u81F3\uFF1A\u5168\u9AD4";
    form.classList.toggle("chat-public", model.channel === "all");
    input.disabled = !r;
    send.disabled = !r || sending;
    create.disabled = busy || inGame;
    join.disabled = create.disabled;
    const count = countCharacters(input.value.trim());
    counter.textContent = `${count} / 300`;
    counter.classList.toggle("chat-error", count > 300);
    const failed = model.failures[model.channel];
    failure.textContent = failed ? "\u672A\u9001\u9054\uFF1A" + failed.error : sending ? "\u50B3\u9001\u4E2D\u2026\uFF08\u5C1A\u672A\u78BA\u8A8D\uFF09" : model.errors[model.channel];
    retry.hidden = !failed;
    const unread = model.unread.all + model.unread.team;
    labelIcon(toggle, "chat", `\u804A\u5929${unread ? " (" + unread + ")" : ""}`);
    if (unread !== lastUnread) {
      lastUnread = unread;
      emit({ type: "unread", count: unread });
    }
    more.hidden = !model.unread[model.channel] || model.bottom[model.channel];
    const labels = { off: "\u95DC\u9589", team: "\u968A\u4F0D", all: g === "game1" ? "\u958B\u555F" : "\u5168\u9AD4\uFF08\u516C\u958B\uFF09" };
    voiceSummary.textContent = `\u9EA5\u514B\u98A8\uFF1A${labels[model.mic]}\u3000\u6536\u807D\uFF1A${labels[model.listen]}\u3000\u5C1A\u672A\u63A5\u901A`;
  }
  function renderMessages(forceBottom = false) {
    const previous = messages.scrollTop, channel = model.channel;
    messages.replaceChildren();
    if (!model.logs[channel].length) messages.append(node2("p", model.room ? "\u9084\u6C92\u6709\u8A0A\u606F\uFF0C\u6253\u8072\u62DB\u547C\u5427\uFF01" : "\u5148\u5EFA\u7ACB\u6216\u52A0\u5165\u623F\u9593\u3002", "chat-empty"));
    for (const m of model.logs[channel]) {
      const item = node2("article", void 0, "chat-message" + (m.sender === model.room?.me.id ? " chat-own" : ""));
      const meta = node2("div", `${m.sender === model.room?.me.id ? "\u4F60\u3000" : ""}${m.nickname}\u3000${new Date(m.time).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })}`, "chat-meta");
      item.append(meta, node2("p", m.text));
      messages.append(item);
    }
    if (forceBottom || model.bottom[channel]) messages.scrollTop = messages.scrollHeight;
    else messages.scrollTop = previous;
  }
  function ding() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      const ctx = new Audio(), osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(1e-3, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.13);
      osc.onended = () => ctx.close();
    } catch {
    }
  }
  create.onclick = () => connect("create");
  join.onclick = () => connect("join");
  leave.onclick = disconnect;
  draw.onclick = () => roomAction("draw").catch(() => {
  });
  restart.onclick = () => roomAction("restart").catch(() => {
  });
  toggle.onclick = () => setOpen(!model.open);
  close2.onclick = () => setOpen(false);
  team.onclick = () => select("team");
  all.onclick = () => select("all");
  input.oninput = () => {
    model.errors[model.channel] = "";
    model.drafts[model.channel] = input.value;
    renderLabels();
  };
  input.oncompositionstart = () => composing = true;
  input.oncompositionend = () => {
    composing = false;
    compositionEnded = Date.now();
  };
  input.onkeydown = (e) => {
    if (shouldSend(e, composing)) {
      e.preventDefault();
      submit();
    }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    submit();
  };
  retry.onclick = () => {
    const failed = model.failures[model.channel];
    if (failed) transmit(failed.packet);
  };
  sound.onchange = () => model.sound = sound.checked;
  messages.onscroll = () => {
    if (!model.open || mutedByOverlay) return;
    model.bottom[model.channel] = messages.scrollHeight - messages.clientHeight - messages.scrollTop < 24;
    if (model.bottom[model.channel]) model.unread[model.channel] = 0;
    renderLabels();
  };
  more.onclick = () => {
    model.bottom[model.channel] = true;
    model.unread[model.channel] = 0;
    renderMessages(true);
    renderLabels();
  };
  for (const event of ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "wheel", "keydown", "keyup"]) root2.addEventListener(event, (e) => e.stopPropagation());
  root2.addEventListener("focusin", () => emit({ type: "focus", active: true }));
  root2.addEventListener("focusout", () => queueMicrotask(() => emit({ type: "focus", active: root2.contains(document.activeElement) })));
  function viewport() {
    const v = window.visualViewport;
    root2.style.setProperty("--chat-vh", (v?.height || innerHeight) + "px");
    root2.style.setProperty("--chat-top", (v?.offsetTop || 0) + "px");
    root2.classList.toggle("chat-keyboard", (v?.height || innerHeight) < 450 && document.activeElement === input);
  }
  input.addEventListener("focus", () => {
    roomTools.open = false;
    viewport();
  });
  input.addEventListener("blur", viewport);
  window.visualViewport?.addEventListener("resize", viewport);
  window.visualViewport?.addEventListener("scroll", viewport);
  viewport();
  window.addEventListener("pagehide", () => {
    clearTimeout(timer);
  });
  var Chat = {
    move(raw) {
      const r = model.room;
      if (!r?.game) return;
      const packet = JSON.parse(raw);
      packet.match = r.match;
      packet.id = crypto.randomUUID();
      roomAction("move", packet).catch((e) => emit({ type: "move_error", message: e.message }));
    },
    roomsAvailable(trial) {
      const config = window.ZIDE_CONFIG || {};
      return config.roomService !== false && !(trial && config.offlineTrial);
    },
    configure(provider) {
      identity = provider;
    },
    connectGodot(fn) {
      callback = fn;
      context();
      launchStartedRoom();
      emit({ type: "unread", count: model.unread.all + model.unread.team });
    },
    authenticate(trial = false) {
      root2.hidden = !this.roomsAvailable(trial);
      renderLabels();
    },
    logout: clearIdentity,
    setContext(modeName) {
      gameMode = modeName;
      mode.value = modeName;
      capacity.hidden = modeName !== "game2";
      if (model.room && model.room.mode !== modeName) disconnect();
      renderVoice();
      renderLabels();
    },
    leave: disconnect,
    openLobby,
    togglePanel() {
      if (model.room) setOpen(!model.open);
      else error2("\u8ACB\u5148\u5728\u5927\u5EF3\u5EFA\u7ACB\u6216\u52A0\u5165\u623F\u9593");
    },
    // Called by the existing lottery UI; only the server chooses a team, never a client-supplied team field.
    drawForGame() {
      if (!model.room) {
        emit({ type: "draw_error", message: "\u623F\u9593\u5C1A\u672A\u9023\u7DDA" });
        return;
      }
      roomAction("draw").then(() => emit({ type: "draw", team: model.room?.me.team || "", role: model.room?.me.role || "" })).catch((e) => emit({ type: "draw_error", message: e.message }));
    },
    newLocalMatch() {
      if (model.room) {
        epoch++;
        clearTimeout(timer);
        model.reset();
        input.value = "";
        roomAction("renew").then(() => {
          if (model.room?.me.team) select("team");
        }).catch(() => {
          disconnect();
          error2("\u65B0\u5C0D\u5C40\u804A\u5929\u5C1A\u672A\u9023\u7DDA\u3002\u904A\u6232\u53EF\u7E7C\u7E8C\uFF0C\u56DE\u5165\u53E3\u5F8C\u91CD\u65B0\u52A0\u5165\u3002");
        });
      }
    },
    setPlaying(value) {
      inGame = value;
      renderLabels();
      if (value && !model.room) status.textContent = "\u591A\u4EBA\u804A\u5929\u8ACB\u5148\u56DE\u5165\u53E3\u52A0\u5165\u623F\u9593\uFF0C\u518D\u958B\u59CB\u904A\u6232\u3002";
    },
    overlay(active) {
      mutedByOverlay = active;
      model.visible = !active;
      root2.classList.toggle("chat-covered", active);
      document.body.classList.toggle("chat-docked", model.open && !root2.hidden && !active);
      window.dispatchEvent(new Event("resize"));
    },
    room() {
      return model.room;
    }
  };
  window.ZideChat = Chat;
  renderVoice();
  renderLabels();

  // node_modules/.pnpm/@supabase+functions-js@2.5.0/node_modules/@supabase/functions-js/dist/module/helper.js
  var resolveFetch = (customFetch) => {
    let _fetch;
    if (customFetch) {
      _fetch = customFetch;
    } else if (typeof fetch === "undefined") {
      _fetch = (...args) => Promise.resolve().then(() => (init_browser(), browser_exports)).then(({ default: fetch3 }) => fetch3(...args));
    } else {
      _fetch = fetch;
    }
    return (...args) => _fetch(...args);
  };

  // node_modules/.pnpm/@supabase+functions-js@2.5.0/node_modules/@supabase/functions-js/dist/module/types.js
  var FunctionsError = class extends Error {
    constructor(message, name = "FunctionsError", context2) {
      super(message);
      this.name = name;
      this.context = context2;
    }
  };
  var FunctionsFetchError = class extends FunctionsError {
    constructor(context2) {
      super("Failed to send a request to the Edge Function", "FunctionsFetchError", context2);
    }
  };
  var FunctionsRelayError = class extends FunctionsError {
    constructor(context2) {
      super("Relay Error invoking the Edge Function", "FunctionsRelayError", context2);
    }
  };
  var FunctionsHttpError = class extends FunctionsError {
    constructor(context2) {
      super("Edge Function returned a non-2xx status code", "FunctionsHttpError", context2);
    }
  };
  var FunctionRegion;
  (function(FunctionRegion2) {
    FunctionRegion2["Any"] = "any";
    FunctionRegion2["ApNortheast1"] = "ap-northeast-1";
    FunctionRegion2["ApNortheast2"] = "ap-northeast-2";
    FunctionRegion2["ApSouth1"] = "ap-south-1";
    FunctionRegion2["ApSoutheast1"] = "ap-southeast-1";
    FunctionRegion2["ApSoutheast2"] = "ap-southeast-2";
    FunctionRegion2["CaCentral1"] = "ca-central-1";
    FunctionRegion2["EuCentral1"] = "eu-central-1";
    FunctionRegion2["EuWest1"] = "eu-west-1";
    FunctionRegion2["EuWest2"] = "eu-west-2";
    FunctionRegion2["EuWest3"] = "eu-west-3";
    FunctionRegion2["SaEast1"] = "sa-east-1";
    FunctionRegion2["UsEast1"] = "us-east-1";
    FunctionRegion2["UsWest1"] = "us-west-1";
    FunctionRegion2["UsWest2"] = "us-west-2";
  })(FunctionRegion || (FunctionRegion = {}));

  // node_modules/.pnpm/@supabase+functions-js@2.5.0/node_modules/@supabase/functions-js/dist/module/FunctionsClient.js
  var __awaiter = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var FunctionsClient = class {
    constructor(url, { headers = {}, customFetch, region = FunctionRegion.Any } = {}) {
      this.url = url;
      this.headers = headers;
      this.region = region;
      this.fetch = resolveFetch(customFetch);
    }
    /**
     * Updates the authorization header
     * @param token - the new jwt token sent in the authorisation header
     */
    setAuth(token) {
      this.headers.Authorization = `Bearer ${token}`;
    }
    /**
     * Invokes a function
     * @param functionName - The name of the Function to invoke.
     * @param options - Options for invoking the Function.
     */
    invoke(functionName, options = {}) {
      var _a;
      return __awaiter(this, void 0, void 0, function* () {
        try {
          const { headers, method, body: functionArgs, signal } = options;
          let _headers = {};
          let { region } = options;
          if (!region) {
            region = this.region;
          }
          const url = new URL(`${this.url}/${functionName}`);
          if (region && region !== "any") {
            _headers["x-region"] = region;
            url.searchParams.set("forceFunctionRegion", region);
          }
          let body;
          if (functionArgs && (headers && !Object.prototype.hasOwnProperty.call(headers, "Content-Type") || !headers)) {
            if (typeof Blob !== "undefined" && functionArgs instanceof Blob || functionArgs instanceof ArrayBuffer) {
              _headers["Content-Type"] = "application/octet-stream";
              body = functionArgs;
            } else if (typeof functionArgs === "string") {
              _headers["Content-Type"] = "text/plain";
              body = functionArgs;
            } else if (typeof FormData !== "undefined" && functionArgs instanceof FormData) {
              body = functionArgs;
            } else {
              _headers["Content-Type"] = "application/json";
              body = JSON.stringify(functionArgs);
            }
          }
          const response = yield this.fetch(url.toString(), {
            method: method || "POST",
            // headers priority is (high to low):
            // 1. invoke-level headers
            // 2. client-level headers
            // 3. default Content-Type header
            headers: Object.assign(Object.assign(Object.assign({}, _headers), this.headers), headers),
            body,
            signal
          }).catch((fetchError) => {
            if (fetchError.name === "AbortError") {
              throw fetchError;
            }
            throw new FunctionsFetchError(fetchError);
          });
          const isRelayError = response.headers.get("x-relay-error");
          if (isRelayError && isRelayError === "true") {
            throw new FunctionsRelayError(response);
          }
          if (!response.ok) {
            throw new FunctionsHttpError(response);
          }
          let responseType = ((_a = response.headers.get("Content-Type")) !== null && _a !== void 0 ? _a : "text/plain").split(";")[0].trim();
          let data;
          if (responseType === "application/json") {
            data = yield response.json();
          } else if (responseType === "application/octet-stream") {
            data = yield response.blob();
          } else if (responseType === "text/event-stream") {
            data = response;
          } else if (responseType === "multipart/form-data") {
            data = yield response.formData();
          } else {
            data = yield response.text();
          }
          return { data, error: null, response };
        } catch (error3) {
          if (error3 instanceof Error && error3.name === "AbortError") {
            return { data: null, error: new FunctionsFetchError(error3) };
          }
          return {
            data: null,
            error: error3,
            response: error3 instanceof FunctionsHttpError || error3 instanceof FunctionsRelayError ? error3.context : void 0
          };
        }
      });
    }
  };

  // node_modules/.pnpm/@supabase+postgrest-js@1.21.4/node_modules/@supabase/postgrest-js/dist/esm/wrapper.mjs
  var import_cjs = __toESM(require_cjs(), 1);
  var {
    PostgrestClient,
    PostgrestQueryBuilder,
    PostgrestFilterBuilder,
    PostgrestTransformBuilder,
    PostgrestBuilder,
    PostgrestError
  } = import_cjs.default;

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/websocket-factory.js
  var WebSocketFactory = class {
    static detectEnvironment() {
      var _a;
      if (typeof WebSocket !== "undefined") {
        return { type: "native", constructor: WebSocket };
      }
      if (typeof globalThis !== "undefined" && typeof globalThis.WebSocket !== "undefined") {
        return { type: "native", constructor: globalThis.WebSocket };
      }
      if (typeof global !== "undefined" && typeof global.WebSocket !== "undefined") {
        return { type: "native", constructor: global.WebSocket };
      }
      if (typeof globalThis !== "undefined" && typeof globalThis.WebSocketPair !== "undefined" && typeof globalThis.WebSocket === "undefined") {
        return {
          type: "cloudflare",
          error: "Cloudflare Workers detected. WebSocket clients are not supported in Cloudflare Workers.",
          workaround: "Use Cloudflare Workers WebSocket API for server-side WebSocket handling, or deploy to a different runtime."
        };
      }
      if (typeof globalThis !== "undefined" && globalThis.EdgeRuntime || typeof navigator !== "undefined" && ((_a = navigator.userAgent) === null || _a === void 0 ? void 0 : _a.includes("Vercel-Edge"))) {
        return {
          type: "unsupported",
          error: "Edge runtime detected (Vercel Edge/Netlify Edge). WebSockets are not supported in edge functions.",
          workaround: "Use serverless functions or a different deployment target for WebSocket functionality."
        };
      }
      if (typeof process !== "undefined") {
        const processVersions = process["versions"];
        if (processVersions && processVersions["node"]) {
          const versionString = processVersions["node"];
          const nodeVersion = parseInt(versionString.replace(/^v/, "").split(".")[0]);
          if (nodeVersion >= 22) {
            if (typeof globalThis.WebSocket !== "undefined") {
              return { type: "native", constructor: globalThis.WebSocket };
            }
            return {
              type: "unsupported",
              error: `Node.js ${nodeVersion} detected but native WebSocket not found.`,
              workaround: "Provide a WebSocket implementation via the transport option."
            };
          }
          return {
            type: "unsupported",
            error: `Node.js ${nodeVersion} detected without native WebSocket support.`,
            workaround: 'For Node.js < 22, install "ws" package and provide it via the transport option:\nimport ws from "ws"\nnew RealtimeClient(url, { transport: ws })'
          };
        }
      }
      return {
        type: "unsupported",
        error: "Unknown JavaScript runtime without WebSocket support.",
        workaround: "Ensure you're running in a supported environment (browser, Node.js, Deno) or provide a custom WebSocket implementation."
      };
    }
    static getWebSocketConstructor() {
      const env = this.detectEnvironment();
      if (env.constructor) {
        return env.constructor;
      }
      let errorMessage = env.error || "WebSocket not supported in this environment.";
      if (env.workaround) {
        errorMessage += `

Suggested solution: ${env.workaround}`;
      }
      throw new Error(errorMessage);
    }
    static createWebSocket(url, protocols) {
      const WS = this.getWebSocketConstructor();
      return new WS(url, protocols);
    }
    static isWebSocketSupported() {
      try {
        const env = this.detectEnvironment();
        return env.type === "native" || env.type === "ws";
      } catch (_a) {
        return false;
      }
    }
  };
  var websocket_factory_default = WebSocketFactory;

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/version.js
  var version = "2.15.5";

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/constants.js
  var DEFAULT_VERSION = `realtime-js/${version}`;
  var VSN = "1.0.0";
  var DEFAULT_TIMEOUT = 1e4;
  var WS_CLOSE_NORMAL = 1e3;
  var MAX_PUSH_BUFFER_SIZE = 100;
  var SOCKET_STATES;
  (function(SOCKET_STATES2) {
    SOCKET_STATES2[SOCKET_STATES2["connecting"] = 0] = "connecting";
    SOCKET_STATES2[SOCKET_STATES2["open"] = 1] = "open";
    SOCKET_STATES2[SOCKET_STATES2["closing"] = 2] = "closing";
    SOCKET_STATES2[SOCKET_STATES2["closed"] = 3] = "closed";
  })(SOCKET_STATES || (SOCKET_STATES = {}));
  var CHANNEL_STATES;
  (function(CHANNEL_STATES2) {
    CHANNEL_STATES2["closed"] = "closed";
    CHANNEL_STATES2["errored"] = "errored";
    CHANNEL_STATES2["joined"] = "joined";
    CHANNEL_STATES2["joining"] = "joining";
    CHANNEL_STATES2["leaving"] = "leaving";
  })(CHANNEL_STATES || (CHANNEL_STATES = {}));
  var CHANNEL_EVENTS;
  (function(CHANNEL_EVENTS2) {
    CHANNEL_EVENTS2["close"] = "phx_close";
    CHANNEL_EVENTS2["error"] = "phx_error";
    CHANNEL_EVENTS2["join"] = "phx_join";
    CHANNEL_EVENTS2["reply"] = "phx_reply";
    CHANNEL_EVENTS2["leave"] = "phx_leave";
    CHANNEL_EVENTS2["access_token"] = "access_token";
  })(CHANNEL_EVENTS || (CHANNEL_EVENTS = {}));
  var TRANSPORTS;
  (function(TRANSPORTS2) {
    TRANSPORTS2["websocket"] = "websocket";
  })(TRANSPORTS || (TRANSPORTS = {}));
  var CONNECTION_STATE;
  (function(CONNECTION_STATE2) {
    CONNECTION_STATE2["Connecting"] = "connecting";
    CONNECTION_STATE2["Open"] = "open";
    CONNECTION_STATE2["Closing"] = "closing";
    CONNECTION_STATE2["Closed"] = "closed";
  })(CONNECTION_STATE || (CONNECTION_STATE = {}));

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/serializer.js
  var Serializer = class {
    constructor() {
      this.HEADER_LENGTH = 1;
    }
    decode(rawPayload, callback3) {
      if (rawPayload.constructor === ArrayBuffer) {
        return callback3(this._binaryDecode(rawPayload));
      }
      if (typeof rawPayload === "string") {
        return callback3(JSON.parse(rawPayload));
      }
      return callback3({});
    }
    _binaryDecode(buffer) {
      const view = new DataView(buffer);
      const decoder = new TextDecoder();
      return this._decodeBroadcast(buffer, view, decoder);
    }
    _decodeBroadcast(buffer, view, decoder) {
      const topicSize = view.getUint8(1);
      const eventSize = view.getUint8(2);
      let offset = this.HEADER_LENGTH + 2;
      const topic = decoder.decode(buffer.slice(offset, offset + topicSize));
      offset = offset + topicSize;
      const event = decoder.decode(buffer.slice(offset, offset + eventSize));
      offset = offset + eventSize;
      const data = JSON.parse(decoder.decode(buffer.slice(offset, buffer.byteLength)));
      return { ref: null, topic, event, payload: data };
    }
  };

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/timer.js
  var Timer = class {
    constructor(callback3, timerCalc) {
      this.callback = callback3;
      this.timerCalc = timerCalc;
      this.timer = void 0;
      this.tries = 0;
      this.callback = callback3;
      this.timerCalc = timerCalc;
    }
    reset() {
      this.tries = 0;
      clearTimeout(this.timer);
      this.timer = void 0;
    }
    // Cancels any previous scheduleTimeout and schedules callback
    scheduleTimeout() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.tries = this.tries + 1;
        this.callback();
      }, this.timerCalc(this.tries + 1));
    }
  };

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/transformers.js
  var PostgresTypes;
  (function(PostgresTypes2) {
    PostgresTypes2["abstime"] = "abstime";
    PostgresTypes2["bool"] = "bool";
    PostgresTypes2["date"] = "date";
    PostgresTypes2["daterange"] = "daterange";
    PostgresTypes2["float4"] = "float4";
    PostgresTypes2["float8"] = "float8";
    PostgresTypes2["int2"] = "int2";
    PostgresTypes2["int4"] = "int4";
    PostgresTypes2["int4range"] = "int4range";
    PostgresTypes2["int8"] = "int8";
    PostgresTypes2["int8range"] = "int8range";
    PostgresTypes2["json"] = "json";
    PostgresTypes2["jsonb"] = "jsonb";
    PostgresTypes2["money"] = "money";
    PostgresTypes2["numeric"] = "numeric";
    PostgresTypes2["oid"] = "oid";
    PostgresTypes2["reltime"] = "reltime";
    PostgresTypes2["text"] = "text";
    PostgresTypes2["time"] = "time";
    PostgresTypes2["timestamp"] = "timestamp";
    PostgresTypes2["timestamptz"] = "timestamptz";
    PostgresTypes2["timetz"] = "timetz";
    PostgresTypes2["tsrange"] = "tsrange";
    PostgresTypes2["tstzrange"] = "tstzrange";
  })(PostgresTypes || (PostgresTypes = {}));
  var convertChangeData = (columns, record, options = {}) => {
    var _a;
    const skipTypes = (_a = options.skipTypes) !== null && _a !== void 0 ? _a : [];
    return Object.keys(record).reduce((acc, rec_key) => {
      acc[rec_key] = convertColumn(rec_key, columns, record, skipTypes);
      return acc;
    }, {});
  };
  var convertColumn = (columnName, columns, record, skipTypes) => {
    const column = columns.find((x) => x.name === columnName);
    const colType = column === null || column === void 0 ? void 0 : column.type;
    const value = record[columnName];
    if (colType && !skipTypes.includes(colType)) {
      return convertCell(colType, value);
    }
    return noop(value);
  };
  var convertCell = (type, value) => {
    if (type.charAt(0) === "_") {
      const dataType = type.slice(1, type.length);
      return toArray(value, dataType);
    }
    switch (type) {
      case PostgresTypes.bool:
        return toBoolean(value);
      case PostgresTypes.float4:
      case PostgresTypes.float8:
      case PostgresTypes.int2:
      case PostgresTypes.int4:
      case PostgresTypes.int8:
      case PostgresTypes.numeric:
      case PostgresTypes.oid:
        return toNumber(value);
      case PostgresTypes.json:
      case PostgresTypes.jsonb:
        return toJson(value);
      case PostgresTypes.timestamp:
        return toTimestampString(value);
      // Format to be consistent with PostgREST
      case PostgresTypes.abstime:
      // To allow users to cast it based on Timezone
      case PostgresTypes.date:
      // To allow users to cast it based on Timezone
      case PostgresTypes.daterange:
      case PostgresTypes.int4range:
      case PostgresTypes.int8range:
      case PostgresTypes.money:
      case PostgresTypes.reltime:
      // To allow users to cast it based on Timezone
      case PostgresTypes.text:
      case PostgresTypes.time:
      // To allow users to cast it based on Timezone
      case PostgresTypes.timestamptz:
      // To allow users to cast it based on Timezone
      case PostgresTypes.timetz:
      // To allow users to cast it based on Timezone
      case PostgresTypes.tsrange:
      case PostgresTypes.tstzrange:
        return noop(value);
      default:
        return noop(value);
    }
  };
  var noop = (value) => {
    return value;
  };
  var toBoolean = (value) => {
    switch (value) {
      case "t":
        return true;
      case "f":
        return false;
      default:
        return value;
    }
  };
  var toNumber = (value) => {
    if (typeof value === "string") {
      const parsedValue = parseFloat(value);
      if (!Number.isNaN(parsedValue)) {
        return parsedValue;
      }
    }
    return value;
  };
  var toJson = (value) => {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch (error3) {
        console.log(`JSON parse error: ${error3}`);
        return value;
      }
    }
    return value;
  };
  var toArray = (value, type) => {
    if (typeof value !== "string") {
      return value;
    }
    const lastIdx = value.length - 1;
    const closeBrace = value[lastIdx];
    const openBrace = value[0];
    if (openBrace === "{" && closeBrace === "}") {
      let arr;
      const valTrim = value.slice(1, lastIdx);
      try {
        arr = JSON.parse("[" + valTrim + "]");
      } catch (_) {
        arr = valTrim ? valTrim.split(",") : [];
      }
      return arr.map((val) => convertCell(type, val));
    }
    return value;
  };
  var toTimestampString = (value) => {
    if (typeof value === "string") {
      return value.replace(" ", "T");
    }
    return value;
  };
  var httpEndpointURL = (socketUrl) => {
    let url = socketUrl;
    url = url.replace(/^ws/i, "http");
    url = url.replace(/(\/socket\/websocket|\/socket|\/websocket)\/?$/i, "");
    return url.replace(/\/+$/, "") + "/api/broadcast";
  };

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/lib/push.js
  var Push = class {
    /**
     * Initializes the Push
     *
     * @param channel The Channel
     * @param event The event, for example `"phx_join"`
     * @param payload The payload, for example `{user_id: 123}`
     * @param timeout The push timeout in milliseconds
     */
    constructor(channel, event, payload = {}, timeout = DEFAULT_TIMEOUT) {
      this.channel = channel;
      this.event = event;
      this.payload = payload;
      this.timeout = timeout;
      this.sent = false;
      this.timeoutTimer = void 0;
      this.ref = "";
      this.receivedResp = null;
      this.recHooks = [];
      this.refEvent = null;
    }
    resend(timeout) {
      this.timeout = timeout;
      this._cancelRefEvent();
      this.ref = "";
      this.refEvent = null;
      this.receivedResp = null;
      this.sent = false;
      this.send();
    }
    send() {
      if (this._hasReceived("timeout")) {
        return;
      }
      this.startTimeout();
      this.sent = true;
      this.channel.socket.push({
        topic: this.channel.topic,
        event: this.event,
        payload: this.payload,
        ref: this.ref,
        join_ref: this.channel._joinRef()
      });
    }
    updatePayload(payload) {
      this.payload = Object.assign(Object.assign({}, this.payload), payload);
    }
    receive(status2, callback3) {
      var _a;
      if (this._hasReceived(status2)) {
        callback3((_a = this.receivedResp) === null || _a === void 0 ? void 0 : _a.response);
      }
      this.recHooks.push({ status: status2, callback: callback3 });
      return this;
    }
    startTimeout() {
      if (this.timeoutTimer) {
        return;
      }
      this.ref = this.channel.socket._makeRef();
      this.refEvent = this.channel._replyEventName(this.ref);
      const callback3 = (payload) => {
        this._cancelRefEvent();
        this._cancelTimeout();
        this.receivedResp = payload;
        this._matchReceive(payload);
      };
      this.channel._on(this.refEvent, {}, callback3);
      this.timeoutTimer = setTimeout(() => {
        this.trigger("timeout", {});
      }, this.timeout);
    }
    trigger(status2, response) {
      if (this.refEvent)
        this.channel._trigger(this.refEvent, { status: status2, response });
    }
    destroy() {
      this._cancelRefEvent();
      this._cancelTimeout();
    }
    _cancelRefEvent() {
      if (!this.refEvent) {
        return;
      }
      this.channel._off(this.refEvent, {});
    }
    _cancelTimeout() {
      clearTimeout(this.timeoutTimer);
      this.timeoutTimer = void 0;
    }
    _matchReceive({ status: status2, response }) {
      this.recHooks.filter((h) => h.status === status2).forEach((h) => h.callback(response));
    }
    _hasReceived(status2) {
      return this.receivedResp && this.receivedResp.status === status2;
    }
  };

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/RealtimePresence.js
  var REALTIME_PRESENCE_LISTEN_EVENTS;
  (function(REALTIME_PRESENCE_LISTEN_EVENTS2) {
    REALTIME_PRESENCE_LISTEN_EVENTS2["SYNC"] = "sync";
    REALTIME_PRESENCE_LISTEN_EVENTS2["JOIN"] = "join";
    REALTIME_PRESENCE_LISTEN_EVENTS2["LEAVE"] = "leave";
  })(REALTIME_PRESENCE_LISTEN_EVENTS || (REALTIME_PRESENCE_LISTEN_EVENTS = {}));
  var RealtimePresence = class _RealtimePresence {
    /**
     * Initializes the Presence.
     *
     * @param channel - The RealtimeChannel
     * @param opts - The options,
     *        for example `{events: {state: 'state', diff: 'diff'}}`
     */
    constructor(channel, opts) {
      this.channel = channel;
      this.state = {};
      this.pendingDiffs = [];
      this.joinRef = null;
      this.enabled = false;
      this.caller = {
        onJoin: () => {
        },
        onLeave: () => {
        },
        onSync: () => {
        }
      };
      const events = (opts === null || opts === void 0 ? void 0 : opts.events) || {
        state: "presence_state",
        diff: "presence_diff"
      };
      this.channel._on(events.state, {}, (newState) => {
        const { onJoin, onLeave, onSync } = this.caller;
        this.joinRef = this.channel._joinRef();
        this.state = _RealtimePresence.syncState(this.state, newState, onJoin, onLeave);
        this.pendingDiffs.forEach((diff) => {
          this.state = _RealtimePresence.syncDiff(this.state, diff, onJoin, onLeave);
        });
        this.pendingDiffs = [];
        onSync();
      });
      this.channel._on(events.diff, {}, (diff) => {
        const { onJoin, onLeave, onSync } = this.caller;
        if (this.inPendingSyncState()) {
          this.pendingDiffs.push(diff);
        } else {
          this.state = _RealtimePresence.syncDiff(this.state, diff, onJoin, onLeave);
          onSync();
        }
      });
      this.onJoin((key, currentPresences, newPresences) => {
        this.channel._trigger("presence", {
          event: "join",
          key,
          currentPresences,
          newPresences
        });
      });
      this.onLeave((key, currentPresences, leftPresences) => {
        this.channel._trigger("presence", {
          event: "leave",
          key,
          currentPresences,
          leftPresences
        });
      });
      this.onSync(() => {
        this.channel._trigger("presence", { event: "sync" });
      });
    }
    /**
     * Used to sync the list of presences on the server with the
     * client's state.
     *
     * An optional `onJoin` and `onLeave` callback can be provided to
     * react to changes in the client's local presences across
     * disconnects and reconnects with the server.
     *
     * @internal
     */
    static syncState(currentState, newState, onJoin, onLeave) {
      const state2 = this.cloneDeep(currentState);
      const transformedState = this.transformState(newState);
      const joins = {};
      const leaves = {};
      this.map(state2, (key, presences) => {
        if (!transformedState[key]) {
          leaves[key] = presences;
        }
      });
      this.map(transformedState, (key, newPresences) => {
        const currentPresences = state2[key];
        if (currentPresences) {
          const newPresenceRefs = newPresences.map((m) => m.presence_ref);
          const curPresenceRefs = currentPresences.map((m) => m.presence_ref);
          const joinedPresences = newPresences.filter((m) => curPresenceRefs.indexOf(m.presence_ref) < 0);
          const leftPresences = currentPresences.filter((m) => newPresenceRefs.indexOf(m.presence_ref) < 0);
          if (joinedPresences.length > 0) {
            joins[key] = joinedPresences;
          }
          if (leftPresences.length > 0) {
            leaves[key] = leftPresences;
          }
        } else {
          joins[key] = newPresences;
        }
      });
      return this.syncDiff(state2, { joins, leaves }, onJoin, onLeave);
    }
    /**
     * Used to sync a diff of presence join and leave events from the
     * server, as they happen.
     *
     * Like `syncState`, `syncDiff` accepts optional `onJoin` and
     * `onLeave` callbacks to react to a user joining or leaving from a
     * device.
     *
     * @internal
     */
    static syncDiff(state2, diff, onJoin, onLeave) {
      const { joins, leaves } = {
        joins: this.transformState(diff.joins),
        leaves: this.transformState(diff.leaves)
      };
      if (!onJoin) {
        onJoin = () => {
        };
      }
      if (!onLeave) {
        onLeave = () => {
        };
      }
      this.map(joins, (key, newPresences) => {
        var _a;
        const currentPresences = (_a = state2[key]) !== null && _a !== void 0 ? _a : [];
        state2[key] = this.cloneDeep(newPresences);
        if (currentPresences.length > 0) {
          const joinedPresenceRefs = state2[key].map((m) => m.presence_ref);
          const curPresences = currentPresences.filter((m) => joinedPresenceRefs.indexOf(m.presence_ref) < 0);
          state2[key].unshift(...curPresences);
        }
        onJoin(key, currentPresences, newPresences);
      });
      this.map(leaves, (key, leftPresences) => {
        let currentPresences = state2[key];
        if (!currentPresences)
          return;
        const presenceRefsToRemove = leftPresences.map((m) => m.presence_ref);
        currentPresences = currentPresences.filter((m) => presenceRefsToRemove.indexOf(m.presence_ref) < 0);
        state2[key] = currentPresences;
        onLeave(key, currentPresences, leftPresences);
        if (currentPresences.length === 0)
          delete state2[key];
      });
      return state2;
    }
    /** @internal */
    static map(obj, func) {
      return Object.getOwnPropertyNames(obj).map((key) => func(key, obj[key]));
    }
    /**
     * Remove 'metas' key
     * Change 'phx_ref' to 'presence_ref'
     * Remove 'phx_ref' and 'phx_ref_prev'
     *
     * @example
     * // returns {
     *  abc123: [
     *    { presence_ref: '2', user_id: 1 },
     *    { presence_ref: '3', user_id: 2 }
     *  ]
     * }
     * RealtimePresence.transformState({
     *  abc123: {
     *    metas: [
     *      { phx_ref: '2', phx_ref_prev: '1' user_id: 1 },
     *      { phx_ref: '3', user_id: 2 }
     *    ]
     *  }
     * })
     *
     * @internal
     */
    static transformState(state2) {
      state2 = this.cloneDeep(state2);
      return Object.getOwnPropertyNames(state2).reduce((newState, key) => {
        const presences = state2[key];
        if ("metas" in presences) {
          newState[key] = presences.metas.map((presence) => {
            presence["presence_ref"] = presence["phx_ref"];
            delete presence["phx_ref"];
            delete presence["phx_ref_prev"];
            return presence;
          });
        } else {
          newState[key] = presences;
        }
        return newState;
      }, {});
    }
    /** @internal */
    static cloneDeep(obj) {
      return JSON.parse(JSON.stringify(obj));
    }
    /** @internal */
    onJoin(callback3) {
      this.caller.onJoin = callback3;
    }
    /** @internal */
    onLeave(callback3) {
      this.caller.onLeave = callback3;
    }
    /** @internal */
    onSync(callback3) {
      this.caller.onSync = callback3;
    }
    /** @internal */
    inPendingSyncState() {
      return !this.joinRef || this.joinRef !== this.channel._joinRef();
    }
  };

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/RealtimeChannel.js
  var REALTIME_POSTGRES_CHANGES_LISTEN_EVENT;
  (function(REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2) {
    REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["ALL"] = "*";
    REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["INSERT"] = "INSERT";
    REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["UPDATE"] = "UPDATE";
    REALTIME_POSTGRES_CHANGES_LISTEN_EVENT2["DELETE"] = "DELETE";
  })(REALTIME_POSTGRES_CHANGES_LISTEN_EVENT || (REALTIME_POSTGRES_CHANGES_LISTEN_EVENT = {}));
  var REALTIME_LISTEN_TYPES;
  (function(REALTIME_LISTEN_TYPES2) {
    REALTIME_LISTEN_TYPES2["BROADCAST"] = "broadcast";
    REALTIME_LISTEN_TYPES2["PRESENCE"] = "presence";
    REALTIME_LISTEN_TYPES2["POSTGRES_CHANGES"] = "postgres_changes";
    REALTIME_LISTEN_TYPES2["SYSTEM"] = "system";
  })(REALTIME_LISTEN_TYPES || (REALTIME_LISTEN_TYPES = {}));
  var REALTIME_SUBSCRIBE_STATES;
  (function(REALTIME_SUBSCRIBE_STATES2) {
    REALTIME_SUBSCRIBE_STATES2["SUBSCRIBED"] = "SUBSCRIBED";
    REALTIME_SUBSCRIBE_STATES2["TIMED_OUT"] = "TIMED_OUT";
    REALTIME_SUBSCRIBE_STATES2["CLOSED"] = "CLOSED";
    REALTIME_SUBSCRIBE_STATES2["CHANNEL_ERROR"] = "CHANNEL_ERROR";
  })(REALTIME_SUBSCRIBE_STATES || (REALTIME_SUBSCRIBE_STATES = {}));
  var RealtimeChannel = class _RealtimeChannel {
    constructor(topic, params = { config: {} }, socket) {
      this.topic = topic;
      this.params = params;
      this.socket = socket;
      this.bindings = {};
      this.state = CHANNEL_STATES.closed;
      this.joinedOnce = false;
      this.pushBuffer = [];
      this.subTopic = topic.replace(/^realtime:/i, "");
      this.params.config = Object.assign({
        broadcast: { ack: false, self: false },
        presence: { key: "", enabled: false },
        private: false
      }, params.config);
      this.timeout = this.socket.timeout;
      this.joinPush = new Push(this, CHANNEL_EVENTS.join, this.params, this.timeout);
      this.rejoinTimer = new Timer(() => this._rejoinUntilConnected(), this.socket.reconnectAfterMs);
      this.joinPush.receive("ok", () => {
        this.state = CHANNEL_STATES.joined;
        this.rejoinTimer.reset();
        this.pushBuffer.forEach((pushEvent) => pushEvent.send());
        this.pushBuffer = [];
      });
      this._onClose(() => {
        this.rejoinTimer.reset();
        this.socket.log("channel", `close ${this.topic} ${this._joinRef()}`);
        this.state = CHANNEL_STATES.closed;
        this.socket._remove(this);
      });
      this._onError((reason) => {
        if (this._isLeaving() || this._isClosed()) {
          return;
        }
        this.socket.log("channel", `error ${this.topic}`, reason);
        this.state = CHANNEL_STATES.errored;
        this.rejoinTimer.scheduleTimeout();
      });
      this.joinPush.receive("timeout", () => {
        if (!this._isJoining()) {
          return;
        }
        this.socket.log("channel", `timeout ${this.topic}`, this.joinPush.timeout);
        this.state = CHANNEL_STATES.errored;
        this.rejoinTimer.scheduleTimeout();
      });
      this.joinPush.receive("error", (reason) => {
        if (this._isLeaving() || this._isClosed()) {
          return;
        }
        this.socket.log("channel", `error ${this.topic}`, reason);
        this.state = CHANNEL_STATES.errored;
        this.rejoinTimer.scheduleTimeout();
      });
      this._on(CHANNEL_EVENTS.reply, {}, (payload, ref) => {
        this._trigger(this._replyEventName(ref), payload);
      });
      this.presence = new RealtimePresence(this);
      this.broadcastEndpointURL = httpEndpointURL(this.socket.endPoint);
      this.private = this.params.config.private || false;
    }
    /** Subscribe registers your client with the server */
    subscribe(callback3, timeout = this.timeout) {
      var _a, _b, _c;
      if (!this.socket.isConnected()) {
        this.socket.connect();
      }
      if (this.state == CHANNEL_STATES.closed) {
        const { config: { broadcast, presence, private: isPrivate } } = this.params;
        const postgres_changes = (_b = (_a = this.bindings.postgres_changes) === null || _a === void 0 ? void 0 : _a.map((r) => r.filter)) !== null && _b !== void 0 ? _b : [];
        const presence_enabled = !!this.bindings[REALTIME_LISTEN_TYPES.PRESENCE] && this.bindings[REALTIME_LISTEN_TYPES.PRESENCE].length > 0 || ((_c = this.params.config.presence) === null || _c === void 0 ? void 0 : _c.enabled) === true;
        const accessTokenPayload = {};
        const config = {
          broadcast,
          presence: Object.assign(Object.assign({}, presence), { enabled: presence_enabled }),
          postgres_changes,
          private: isPrivate
        };
        if (this.socket.accessTokenValue) {
          accessTokenPayload.access_token = this.socket.accessTokenValue;
        }
        this._onError((e) => callback3 === null || callback3 === void 0 ? void 0 : callback3(REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR, e));
        this._onClose(() => callback3 === null || callback3 === void 0 ? void 0 : callback3(REALTIME_SUBSCRIBE_STATES.CLOSED));
        this.updateJoinPayload(Object.assign({ config }, accessTokenPayload));
        this.joinedOnce = true;
        this._rejoin(timeout);
        this.joinPush.receive("ok", async ({ postgres_changes: postgres_changes2 }) => {
          var _a2;
          this.socket.setAuth();
          if (postgres_changes2 === void 0) {
            callback3 === null || callback3 === void 0 ? void 0 : callback3(REALTIME_SUBSCRIBE_STATES.SUBSCRIBED);
            return;
          } else {
            const clientPostgresBindings = this.bindings.postgres_changes;
            const bindingsLen = (_a2 = clientPostgresBindings === null || clientPostgresBindings === void 0 ? void 0 : clientPostgresBindings.length) !== null && _a2 !== void 0 ? _a2 : 0;
            const newPostgresBindings = [];
            for (let i = 0; i < bindingsLen; i++) {
              const clientPostgresBinding = clientPostgresBindings[i];
              const { filter: { event, schema, table, filter: filter2 } } = clientPostgresBinding;
              const serverPostgresFilter = postgres_changes2 && postgres_changes2[i];
              if (serverPostgresFilter && serverPostgresFilter.event === event && serverPostgresFilter.schema === schema && serverPostgresFilter.table === table && serverPostgresFilter.filter === filter2) {
                newPostgresBindings.push(Object.assign(Object.assign({}, clientPostgresBinding), { id: serverPostgresFilter.id }));
              } else {
                this.unsubscribe();
                this.state = CHANNEL_STATES.errored;
                callback3 === null || callback3 === void 0 ? void 0 : callback3(REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR, new Error("mismatch between server and client bindings for postgres changes"));
                return;
              }
            }
            this.bindings.postgres_changes = newPostgresBindings;
            callback3 && callback3(REALTIME_SUBSCRIBE_STATES.SUBSCRIBED);
            return;
          }
        }).receive("error", (error3) => {
          this.state = CHANNEL_STATES.errored;
          callback3 === null || callback3 === void 0 ? void 0 : callback3(REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR, new Error(JSON.stringify(Object.values(error3).join(", ") || "error")));
          return;
        }).receive("timeout", () => {
          callback3 === null || callback3 === void 0 ? void 0 : callback3(REALTIME_SUBSCRIBE_STATES.TIMED_OUT);
          return;
        });
      }
      return this;
    }
    presenceState() {
      return this.presence.state;
    }
    async track(payload, opts = {}) {
      return await this.send({
        type: "presence",
        event: "track",
        payload
      }, opts.timeout || this.timeout);
    }
    async untrack(opts = {}) {
      return await this.send({
        type: "presence",
        event: "untrack"
      }, opts);
    }
    on(type, filter2, callback3) {
      if (this.state === CHANNEL_STATES.joined && type === REALTIME_LISTEN_TYPES.PRESENCE) {
        this.socket.log("channel", `resubscribe to ${this.topic} due to change in presence callbacks on joined channel`);
        this.unsubscribe().then(() => this.subscribe());
      }
      return this._on(type, filter2, callback3);
    }
    /**
     * Sends a message into the channel.
     *
     * @param args Arguments to send to channel
     * @param args.type The type of event to send
     * @param args.event The name of the event being sent
     * @param args.payload Payload to be sent
     * @param opts Options to be used during the send process
     */
    async send(args, opts = {}) {
      var _a, _b;
      if (!this._canPush() && args.type === "broadcast") {
        const { event, payload: endpoint_payload } = args;
        const authorization = this.socket.accessTokenValue ? `Bearer ${this.socket.accessTokenValue}` : "";
        const options = {
          method: "POST",
          headers: {
            Authorization: authorization,
            apikey: this.socket.apiKey ? this.socket.apiKey : "",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messages: [
              {
                topic: this.subTopic,
                event,
                payload: endpoint_payload,
                private: this.private
              }
            ]
          })
        };
        try {
          const response = await this._fetchWithTimeout(this.broadcastEndpointURL, options, (_a = opts.timeout) !== null && _a !== void 0 ? _a : this.timeout);
          await ((_b = response.body) === null || _b === void 0 ? void 0 : _b.cancel());
          return response.ok ? "ok" : "error";
        } catch (error3) {
          if (error3.name === "AbortError") {
            return "timed out";
          } else {
            return "error";
          }
        }
      } else {
        return new Promise((resolve) => {
          var _a2, _b2, _c;
          const push = this._push(args.type, args, opts.timeout || this.timeout);
          if (args.type === "broadcast" && !((_c = (_b2 = (_a2 = this.params) === null || _a2 === void 0 ? void 0 : _a2.config) === null || _b2 === void 0 ? void 0 : _b2.broadcast) === null || _c === void 0 ? void 0 : _c.ack)) {
            resolve("ok");
          }
          push.receive("ok", () => resolve("ok"));
          push.receive("error", () => resolve("error"));
          push.receive("timeout", () => resolve("timed out"));
        });
      }
    }
    updateJoinPayload(payload) {
      this.joinPush.updatePayload(payload);
    }
    /**
     * Leaves the channel.
     *
     * Unsubscribes from server events, and instructs channel to terminate on server.
     * Triggers onClose() hooks.
     *
     * To receive leave acknowledgements, use the a `receive` hook to bind to the server ack, ie:
     * channel.unsubscribe().receive("ok", () => alert("left!") )
     */
    unsubscribe(timeout = this.timeout) {
      this.state = CHANNEL_STATES.leaving;
      const onClose = () => {
        this.socket.log("channel", `leave ${this.topic}`);
        this._trigger(CHANNEL_EVENTS.close, "leave", this._joinRef());
      };
      this.joinPush.destroy();
      let leavePush = null;
      return new Promise((resolve) => {
        leavePush = new Push(this, CHANNEL_EVENTS.leave, {}, timeout);
        leavePush.receive("ok", () => {
          onClose();
          resolve("ok");
        }).receive("timeout", () => {
          onClose();
          resolve("timed out");
        }).receive("error", () => {
          resolve("error");
        });
        leavePush.send();
        if (!this._canPush()) {
          leavePush.trigger("ok", {});
        }
      }).finally(() => {
        leavePush === null || leavePush === void 0 ? void 0 : leavePush.destroy();
      });
    }
    /**
     * Teardown the channel.
     *
     * Destroys and stops related timers.
     */
    teardown() {
      this.pushBuffer.forEach((push) => push.destroy());
      this.pushBuffer = [];
      this.rejoinTimer.reset();
      this.joinPush.destroy();
      this.state = CHANNEL_STATES.closed;
      this.bindings = {};
    }
    /** @internal */
    async _fetchWithTimeout(url, options, timeout) {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);
      const response = await this.socket.fetch(url, Object.assign(Object.assign({}, options), { signal: controller.signal }));
      clearTimeout(id);
      return response;
    }
    /** @internal */
    _push(event, payload, timeout = this.timeout) {
      if (!this.joinedOnce) {
        throw `tried to push '${event}' to '${this.topic}' before joining. Use channel.subscribe() before pushing events`;
      }
      let pushEvent = new Push(this, event, payload, timeout);
      if (this._canPush()) {
        pushEvent.send();
      } else {
        this._addToPushBuffer(pushEvent);
      }
      return pushEvent;
    }
    /** @internal */
    _addToPushBuffer(pushEvent) {
      pushEvent.startTimeout();
      this.pushBuffer.push(pushEvent);
      if (this.pushBuffer.length > MAX_PUSH_BUFFER_SIZE) {
        const removedPush = this.pushBuffer.shift();
        if (removedPush) {
          removedPush.destroy();
          this.socket.log("channel", `discarded push due to buffer overflow: ${removedPush.event}`, removedPush.payload);
        }
      }
    }
    /**
     * Overridable message hook
     *
     * Receives all events for specialized message handling before dispatching to the channel callbacks.
     * Must return the payload, modified or unmodified.
     *
     * @internal
     */
    _onMessage(_event, payload, _ref) {
      return payload;
    }
    /** @internal */
    _isMember(topic) {
      return this.topic === topic;
    }
    /** @internal */
    _joinRef() {
      return this.joinPush.ref;
    }
    /** @internal */
    _trigger(type, payload, ref) {
      var _a, _b;
      const typeLower = type.toLocaleLowerCase();
      const { close: close3, error: error3, leave: leave2, join: join2 } = CHANNEL_EVENTS;
      const events = [close3, error3, leave2, join2];
      if (ref && events.indexOf(typeLower) >= 0 && ref !== this._joinRef()) {
        return;
      }
      let handledPayload = this._onMessage(typeLower, payload, ref);
      if (payload && !handledPayload) {
        throw "channel onMessage callbacks must return the payload, modified or unmodified";
      }
      if (["insert", "update", "delete"].includes(typeLower)) {
        (_a = this.bindings.postgres_changes) === null || _a === void 0 ? void 0 : _a.filter((bind) => {
          var _a2, _b2, _c;
          return ((_a2 = bind.filter) === null || _a2 === void 0 ? void 0 : _a2.event) === "*" || ((_c = (_b2 = bind.filter) === null || _b2 === void 0 ? void 0 : _b2.event) === null || _c === void 0 ? void 0 : _c.toLocaleLowerCase()) === typeLower;
        }).map((bind) => bind.callback(handledPayload, ref));
      } else {
        (_b = this.bindings[typeLower]) === null || _b === void 0 ? void 0 : _b.filter((bind) => {
          var _a2, _b2, _c, _d, _e, _f;
          if (["broadcast", "presence", "postgres_changes"].includes(typeLower)) {
            if ("id" in bind) {
              const bindId = bind.id;
              const bindEvent = (_a2 = bind.filter) === null || _a2 === void 0 ? void 0 : _a2.event;
              return bindId && ((_b2 = payload.ids) === null || _b2 === void 0 ? void 0 : _b2.includes(bindId)) && (bindEvent === "*" || (bindEvent === null || bindEvent === void 0 ? void 0 : bindEvent.toLocaleLowerCase()) === ((_c = payload.data) === null || _c === void 0 ? void 0 : _c.type.toLocaleLowerCase()));
            } else {
              const bindEvent = (_e = (_d = bind === null || bind === void 0 ? void 0 : bind.filter) === null || _d === void 0 ? void 0 : _d.event) === null || _e === void 0 ? void 0 : _e.toLocaleLowerCase();
              return bindEvent === "*" || bindEvent === ((_f = payload === null || payload === void 0 ? void 0 : payload.event) === null || _f === void 0 ? void 0 : _f.toLocaleLowerCase());
            }
          } else {
            return bind.type.toLocaleLowerCase() === typeLower;
          }
        }).map((bind) => {
          if (typeof handledPayload === "object" && "ids" in handledPayload) {
            const postgresChanges = handledPayload.data;
            const { schema, table, commit_timestamp, type: type2, errors } = postgresChanges;
            const enrichedPayload = {
              schema,
              table,
              commit_timestamp,
              eventType: type2,
              new: {},
              old: {},
              errors
            };
            handledPayload = Object.assign(Object.assign({}, enrichedPayload), this._getPayloadRecords(postgresChanges));
          }
          bind.callback(handledPayload, ref);
        });
      }
    }
    /** @internal */
    _isClosed() {
      return this.state === CHANNEL_STATES.closed;
    }
    /** @internal */
    _isJoined() {
      return this.state === CHANNEL_STATES.joined;
    }
    /** @internal */
    _isJoining() {
      return this.state === CHANNEL_STATES.joining;
    }
    /** @internal */
    _isLeaving() {
      return this.state === CHANNEL_STATES.leaving;
    }
    /** @internal */
    _replyEventName(ref) {
      return `chan_reply_${ref}`;
    }
    /** @internal */
    _on(type, filter2, callback3) {
      const typeLower = type.toLocaleLowerCase();
      const binding = {
        type: typeLower,
        filter: filter2,
        callback: callback3
      };
      if (this.bindings[typeLower]) {
        this.bindings[typeLower].push(binding);
      } else {
        this.bindings[typeLower] = [binding];
      }
      return this;
    }
    /** @internal */
    _off(type, filter2) {
      const typeLower = type.toLocaleLowerCase();
      if (this.bindings[typeLower]) {
        this.bindings[typeLower] = this.bindings[typeLower].filter((bind) => {
          var _a;
          return !(((_a = bind.type) === null || _a === void 0 ? void 0 : _a.toLocaleLowerCase()) === typeLower && _RealtimeChannel.isEqual(bind.filter, filter2));
        });
      }
      return this;
    }
    /** @internal */
    static isEqual(obj1, obj2) {
      if (Object.keys(obj1).length !== Object.keys(obj2).length) {
        return false;
      }
      for (const k in obj1) {
        if (obj1[k] !== obj2[k]) {
          return false;
        }
      }
      return true;
    }
    /** @internal */
    _rejoinUntilConnected() {
      this.rejoinTimer.scheduleTimeout();
      if (this.socket.isConnected()) {
        this._rejoin();
      }
    }
    /**
     * Registers a callback that will be executed when the channel closes.
     *
     * @internal
     */
    _onClose(callback3) {
      this._on(CHANNEL_EVENTS.close, {}, callback3);
    }
    /**
     * Registers a callback that will be executed when the channel encounteres an error.
     *
     * @internal
     */
    _onError(callback3) {
      this._on(CHANNEL_EVENTS.error, {}, (reason) => callback3(reason));
    }
    /**
     * Returns `true` if the socket is connected and the channel has been joined.
     *
     * @internal
     */
    _canPush() {
      return this.socket.isConnected() && this._isJoined();
    }
    /** @internal */
    _rejoin(timeout = this.timeout) {
      if (this._isLeaving()) {
        return;
      }
      this.socket._leaveOpenTopic(this.topic);
      this.state = CHANNEL_STATES.joining;
      this.joinPush.resend(timeout);
    }
    /** @internal */
    _getPayloadRecords(payload) {
      const records = {
        new: {},
        old: {}
      };
      if (payload.type === "INSERT" || payload.type === "UPDATE") {
        records.new = convertChangeData(payload.columns, payload.record);
      }
      if (payload.type === "UPDATE" || payload.type === "DELETE") {
        records.old = convertChangeData(payload.columns, payload.old_record);
      }
      return records;
    }
  };

  // node_modules/.pnpm/@supabase+realtime-js@2.15.5/node_modules/@supabase/realtime-js/dist/module/RealtimeClient.js
  var noop2 = () => {
  };
  var CONNECTION_TIMEOUTS = {
    HEARTBEAT_INTERVAL: 25e3,
    RECONNECT_DELAY: 10,
    HEARTBEAT_TIMEOUT_FALLBACK: 100
  };
  var RECONNECT_INTERVALS = [1e3, 2e3, 5e3, 1e4];
  var DEFAULT_RECONNECT_FALLBACK = 1e4;
  var WORKER_SCRIPT = `
  addEventListener("message", (e) => {
    if (e.data.event === "start") {
      setInterval(() => postMessage({ event: "keepAlive" }), e.data.interval);
    }
  });`;
  var RealtimeClient = class {
    /**
     * Initializes the Socket.
     *
     * @param endPoint The string WebSocket endpoint, ie, "ws://example.com/socket", "wss://example.com", "/socket" (inherited host & protocol)
     * @param httpEndpoint The string HTTP endpoint, ie, "https://example.com", "/" (inherited host & protocol)
     * @param options.transport The Websocket Transport, for example WebSocket. This can be a custom implementation
     * @param options.timeout The default timeout in milliseconds to trigger push timeouts.
     * @param options.params The optional params to pass when connecting.
     * @param options.headers Deprecated: headers cannot be set on websocket connections and this option will be removed in the future.
     * @param options.heartbeatIntervalMs The millisec interval to send a heartbeat message.
     * @param options.heartbeatCallback The optional function to handle heartbeat status.
     * @param options.logger The optional function for specialized logging, ie: logger: (kind, msg, data) => { console.log(`${kind}: ${msg}`, data) }
     * @param options.logLevel Sets the log level for Realtime
     * @param options.encode The function to encode outgoing messages. Defaults to JSON: (payload, callback) => callback(JSON.stringify(payload))
     * @param options.decode The function to decode incoming messages. Defaults to Serializer's decode.
     * @param options.reconnectAfterMs he optional function that returns the millsec reconnect interval. Defaults to stepped backoff off.
     * @param options.worker Use Web Worker to set a side flow. Defaults to false.
     * @param options.workerUrl The URL of the worker script. Defaults to https://realtime.supabase.com/worker.js that includes a heartbeat event call to keep the connection alive.
     */
    constructor(endPoint, options) {
      var _a;
      this.accessTokenValue = null;
      this.apiKey = null;
      this.channels = new Array();
      this.endPoint = "";
      this.httpEndpoint = "";
      this.headers = {};
      this.params = {};
      this.timeout = DEFAULT_TIMEOUT;
      this.transport = null;
      this.heartbeatIntervalMs = CONNECTION_TIMEOUTS.HEARTBEAT_INTERVAL;
      this.heartbeatTimer = void 0;
      this.pendingHeartbeatRef = null;
      this.heartbeatCallback = noop2;
      this.ref = 0;
      this.reconnectTimer = null;
      this.logger = noop2;
      this.conn = null;
      this.sendBuffer = [];
      this.serializer = new Serializer();
      this.stateChangeCallbacks = {
        open: [],
        close: [],
        error: [],
        message: []
      };
      this.accessToken = null;
      this._connectionState = "disconnected";
      this._wasManualDisconnect = false;
      this._authPromise = null;
      this._resolveFetch = (customFetch) => {
        let _fetch;
        if (customFetch) {
          _fetch = customFetch;
        } else if (typeof fetch === "undefined") {
          _fetch = (...args) => Promise.resolve().then(() => (init_browser(), browser_exports)).then(({ default: fetch3 }) => fetch3(...args)).catch((error3) => {
            throw new Error(`Failed to load @supabase/node-fetch: ${error3.message}. This is required for HTTP requests in Node.js environments without native fetch.`);
          });
        } else {
          _fetch = fetch;
        }
        return (...args) => _fetch(...args);
      };
      if (!((_a = options === null || options === void 0 ? void 0 : options.params) === null || _a === void 0 ? void 0 : _a.apikey)) {
        throw new Error("API key is required to connect to Realtime");
      }
      this.apiKey = options.params.apikey;
      this.endPoint = `${endPoint}/${TRANSPORTS.websocket}`;
      this.httpEndpoint = httpEndpointURL(endPoint);
      this._initializeOptions(options);
      this._setupReconnectionTimer();
      this.fetch = this._resolveFetch(options === null || options === void 0 ? void 0 : options.fetch);
    }
    /**
     * Connects the socket, unless already connected.
     */
    connect() {
      if (this.isConnecting() || this.isDisconnecting() || this.conn !== null && this.isConnected()) {
        return;
      }
      this._setConnectionState("connecting");
      this._setAuthSafely("connect");
      if (this.transport) {
        this.conn = new this.transport(this.endpointURL());
      } else {
        try {
          this.conn = websocket_factory_default.createWebSocket(this.endpointURL());
        } catch (error3) {
          this._setConnectionState("disconnected");
          const errorMessage = error3.message;
          if (errorMessage.includes("Node.js")) {
            throw new Error(`${errorMessage}

To use Realtime in Node.js, you need to provide a WebSocket implementation:

Option 1: Use Node.js 22+ which has native WebSocket support
Option 2: Install and provide the "ws" package:

  npm install ws

  import ws from "ws"
  const client = new RealtimeClient(url, {
    ...options,
    transport: ws
  })`);
          }
          throw new Error(`WebSocket not available: ${errorMessage}`);
        }
      }
      this._setupConnectionHandlers();
    }
    /**
     * Returns the URL of the websocket.
     * @returns string The URL of the websocket.
     */
    endpointURL() {
      return this._appendParams(this.endPoint, Object.assign({}, this.params, { vsn: VSN }));
    }
    /**
     * Disconnects the socket.
     *
     * @param code A numeric status code to send on disconnect.
     * @param reason A custom reason for the disconnect.
     */
    disconnect(code2, reason) {
      if (this.isDisconnecting()) {
        return;
      }
      this._setConnectionState("disconnecting", true);
      if (this.conn) {
        const fallbackTimer = setTimeout(() => {
          this._setConnectionState("disconnected");
        }, 100);
        this.conn.onclose = () => {
          clearTimeout(fallbackTimer);
          this._setConnectionState("disconnected");
        };
        if (code2) {
          this.conn.close(code2, reason !== null && reason !== void 0 ? reason : "");
        } else {
          this.conn.close();
        }
        this._teardownConnection();
      } else {
        this._setConnectionState("disconnected");
      }
    }
    /**
     * Returns all created channels
     */
    getChannels() {
      return this.channels;
    }
    /**
     * Unsubscribes and removes a single channel
     * @param channel A RealtimeChannel instance
     */
    async removeChannel(channel) {
      const status2 = await channel.unsubscribe();
      if (this.channels.length === 0) {
        this.disconnect();
      }
      return status2;
    }
    /**
     * Unsubscribes and removes all channels
     */
    async removeAllChannels() {
      const values_1 = await Promise.all(this.channels.map((channel) => channel.unsubscribe()));
      this.channels = [];
      this.disconnect();
      return values_1;
    }
    /**
     * Logs the message.
     *
     * For customized logging, `this.logger` can be overridden.
     */
    log(kind, msg, data) {
      this.logger(kind, msg, data);
    }
    /**
     * Returns the current state of the socket.
     */
    connectionState() {
      switch (this.conn && this.conn.readyState) {
        case SOCKET_STATES.connecting:
          return CONNECTION_STATE.Connecting;
        case SOCKET_STATES.open:
          return CONNECTION_STATE.Open;
        case SOCKET_STATES.closing:
          return CONNECTION_STATE.Closing;
        default:
          return CONNECTION_STATE.Closed;
      }
    }
    /**
     * Returns `true` is the connection is open.
     */
    isConnected() {
      return this.connectionState() === CONNECTION_STATE.Open;
    }
    /**
     * Returns `true` if the connection is currently connecting.
     */
    isConnecting() {
      return this._connectionState === "connecting";
    }
    /**
     * Returns `true` if the connection is currently disconnecting.
     */
    isDisconnecting() {
      return this._connectionState === "disconnecting";
    }
    channel(topic, params = { config: {} }) {
      const realtimeTopic = `realtime:${topic}`;
      const exists = this.getChannels().find((c) => c.topic === realtimeTopic);
      if (!exists) {
        const chan = new RealtimeChannel(`realtime:${topic}`, params, this);
        this.channels.push(chan);
        return chan;
      } else {
        return exists;
      }
    }
    /**
     * Push out a message if the socket is connected.
     *
     * If the socket is not connected, the message gets enqueued within a local buffer, and sent out when a connection is next established.
     */
    push(data) {
      const { topic, event, payload, ref } = data;
      const callback3 = () => {
        this.encode(data, (result) => {
          var _a;
          (_a = this.conn) === null || _a === void 0 ? void 0 : _a.send(result);
        });
      };
      this.log("push", `${topic} ${event} (${ref})`, payload);
      if (this.isConnected()) {
        callback3();
      } else {
        this.sendBuffer.push(callback3);
      }
    }
    /**
     * Sets the JWT access token used for channel subscription authorization and Realtime RLS.
     *
     * If param is null it will use the `accessToken` callback function or the token set on the client.
     *
     * On callback used, it will set the value of the token internal to the client.
     *
     * @param token A JWT string to override the token set on the client.
     */
    async setAuth(token = null) {
      this._authPromise = this._performAuth(token);
      try {
        await this._authPromise;
      } finally {
        this._authPromise = null;
      }
    }
    /**
     * Sends a heartbeat message if the socket is connected.
     */
    async sendHeartbeat() {
      var _a;
      if (!this.isConnected()) {
        try {
          this.heartbeatCallback("disconnected");
        } catch (e) {
          this.log("error", "error in heartbeat callback", e);
        }
        return;
      }
      if (this.pendingHeartbeatRef) {
        this.pendingHeartbeatRef = null;
        this.log("transport", "heartbeat timeout. Attempting to re-establish connection");
        try {
          this.heartbeatCallback("timeout");
        } catch (e) {
          this.log("error", "error in heartbeat callback", e);
        }
        this._wasManualDisconnect = false;
        (_a = this.conn) === null || _a === void 0 ? void 0 : _a.close(WS_CLOSE_NORMAL, "heartbeat timeout");
        setTimeout(() => {
          var _a2;
          if (!this.isConnected()) {
            (_a2 = this.reconnectTimer) === null || _a2 === void 0 ? void 0 : _a2.scheduleTimeout();
          }
        }, CONNECTION_TIMEOUTS.HEARTBEAT_TIMEOUT_FALLBACK);
        return;
      }
      this.pendingHeartbeatRef = this._makeRef();
      this.push({
        topic: "phoenix",
        event: "heartbeat",
        payload: {},
        ref: this.pendingHeartbeatRef
      });
      try {
        this.heartbeatCallback("sent");
      } catch (e) {
        this.log("error", "error in heartbeat callback", e);
      }
      this._setAuthSafely("heartbeat");
    }
    onHeartbeat(callback3) {
      this.heartbeatCallback = callback3;
    }
    /**
     * Flushes send buffer
     */
    flushSendBuffer() {
      if (this.isConnected() && this.sendBuffer.length > 0) {
        this.sendBuffer.forEach((callback3) => callback3());
        this.sendBuffer = [];
      }
    }
    /**
     * Return the next message ref, accounting for overflows
     *
     * @internal
     */
    _makeRef() {
      let newRef = this.ref + 1;
      if (newRef === this.ref) {
        this.ref = 0;
      } else {
        this.ref = newRef;
      }
      return this.ref.toString();
    }
    /**
     * Unsubscribe from channels with the specified topic.
     *
     * @internal
     */
    _leaveOpenTopic(topic) {
      let dupChannel = this.channels.find((c) => c.topic === topic && (c._isJoined() || c._isJoining()));
      if (dupChannel) {
        this.log("transport", `leaving duplicate topic "${topic}"`);
        dupChannel.unsubscribe();
      }
    }
    /**
     * Removes a subscription from the socket.
     *
     * @param channel An open subscription.
     *
     * @internal
     */
    _remove(channel) {
      this.channels = this.channels.filter((c) => c.topic !== channel.topic);
    }
    /** @internal */
    _onConnMessage(rawMessage) {
      this.decode(rawMessage.data, (msg) => {
        if (msg.topic === "phoenix" && msg.event === "phx_reply") {
          try {
            this.heartbeatCallback(msg.payload.status === "ok" ? "ok" : "error");
          } catch (e) {
            this.log("error", "error in heartbeat callback", e);
          }
        }
        if (msg.ref && msg.ref === this.pendingHeartbeatRef) {
          this.pendingHeartbeatRef = null;
        }
        const { topic, event, payload, ref } = msg;
        const refString = ref ? `(${ref})` : "";
        const status2 = payload.status || "";
        this.log("receive", `${status2} ${topic} ${event} ${refString}`.trim(), payload);
        this.channels.filter((channel) => channel._isMember(topic)).forEach((channel) => channel._trigger(event, payload, ref));
        this._triggerStateCallbacks("message", msg);
      });
    }
    /**
     * Clear specific timer
     * @internal
     */
    _clearTimer(timer2) {
      var _a;
      if (timer2 === "heartbeat" && this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = void 0;
      } else if (timer2 === "reconnect") {
        (_a = this.reconnectTimer) === null || _a === void 0 ? void 0 : _a.reset();
      }
    }
    /**
     * Clear all timers
     * @internal
     */
    _clearAllTimers() {
      this._clearTimer("heartbeat");
      this._clearTimer("reconnect");
    }
    /**
     * Setup connection handlers for WebSocket events
     * @internal
     */
    _setupConnectionHandlers() {
      if (!this.conn)
        return;
      if ("binaryType" in this.conn) {
        ;
        this.conn.binaryType = "arraybuffer";
      }
      this.conn.onopen = () => this._onConnOpen();
      this.conn.onerror = (error3) => this._onConnError(error3);
      this.conn.onmessage = (event) => this._onConnMessage(event);
      this.conn.onclose = (event) => this._onConnClose(event);
    }
    /**
     * Teardown connection and cleanup resources
     * @internal
     */
    _teardownConnection() {
      if (this.conn) {
        this.conn.onopen = null;
        this.conn.onerror = null;
        this.conn.onmessage = null;
        this.conn.onclose = null;
        this.conn = null;
      }
      this._clearAllTimers();
      this.channels.forEach((channel) => channel.teardown());
    }
    /** @internal */
    _onConnOpen() {
      this._setConnectionState("connected");
      this.log("transport", `connected to ${this.endpointURL()}`);
      this.flushSendBuffer();
      this._clearTimer("reconnect");
      if (!this.worker) {
        this._startHeartbeat();
      } else {
        if (!this.workerRef) {
          this._startWorkerHeartbeat();
        }
      }
      this._triggerStateCallbacks("open");
    }
    /** @internal */
    _startHeartbeat() {
      this.heartbeatTimer && clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = setInterval(() => this.sendHeartbeat(), this.heartbeatIntervalMs);
    }
    /** @internal */
    _startWorkerHeartbeat() {
      if (this.workerUrl) {
        this.log("worker", `starting worker for from ${this.workerUrl}`);
      } else {
        this.log("worker", `starting default worker`);
      }
      const objectUrl = this._workerObjectUrl(this.workerUrl);
      this.workerRef = new Worker(objectUrl);
      this.workerRef.onerror = (error3) => {
        this.log("worker", "worker error", error3.message);
        this.workerRef.terminate();
      };
      this.workerRef.onmessage = (event) => {
        if (event.data.event === "keepAlive") {
          this.sendHeartbeat();
        }
      };
      this.workerRef.postMessage({
        event: "start",
        interval: this.heartbeatIntervalMs
      });
    }
    /** @internal */
    _onConnClose(event) {
      var _a;
      this._setConnectionState("disconnected");
      this.log("transport", "close", event);
      this._triggerChanError();
      this._clearTimer("heartbeat");
      if (!this._wasManualDisconnect) {
        (_a = this.reconnectTimer) === null || _a === void 0 ? void 0 : _a.scheduleTimeout();
      }
      this._triggerStateCallbacks("close", event);
    }
    /** @internal */
    _onConnError(error3) {
      this._setConnectionState("disconnected");
      this.log("transport", `${error3}`);
      this._triggerChanError();
      this._triggerStateCallbacks("error", error3);
    }
    /** @internal */
    _triggerChanError() {
      this.channels.forEach((channel) => channel._trigger(CHANNEL_EVENTS.error));
    }
    /** @internal */
    _appendParams(url, params) {
      if (Object.keys(params).length === 0) {
        return url;
      }
      const prefix = url.match(/\?/) ? "&" : "?";
      const query = new URLSearchParams(params);
      return `${url}${prefix}${query}`;
    }
    _workerObjectUrl(url) {
      let result_url;
      if (url) {
        result_url = url;
      } else {
        const blob = new Blob([WORKER_SCRIPT], { type: "application/javascript" });
        result_url = URL.createObjectURL(blob);
      }
      return result_url;
    }
    /**
     * Set connection state with proper state management
     * @internal
     */
    _setConnectionState(state2, manual = false) {
      this._connectionState = state2;
      if (state2 === "connecting") {
        this._wasManualDisconnect = false;
      } else if (state2 === "disconnecting") {
        this._wasManualDisconnect = manual;
      }
    }
    /**
     * Perform the actual auth operation
     * @internal
     */
    async _performAuth(token = null) {
      let tokenToSend;
      if (token) {
        tokenToSend = token;
      } else if (this.accessToken) {
        tokenToSend = await this.accessToken();
      } else {
        tokenToSend = this.accessTokenValue;
      }
      if (this.accessTokenValue != tokenToSend) {
        this.accessTokenValue = tokenToSend;
        this.channels.forEach((channel) => {
          const payload = {
            access_token: tokenToSend,
            version: DEFAULT_VERSION
          };
          tokenToSend && channel.updateJoinPayload(payload);
          if (channel.joinedOnce && channel._isJoined()) {
            channel._push(CHANNEL_EVENTS.access_token, {
              access_token: tokenToSend
            });
          }
        });
      }
    }
    /**
     * Wait for any in-flight auth operations to complete
     * @internal
     */
    async _waitForAuthIfNeeded() {
      if (this._authPromise) {
        await this._authPromise;
      }
    }
    /**
     * Safely call setAuth with standardized error handling
     * @internal
     */
    _setAuthSafely(context2 = "general") {
      this.setAuth().catch((e) => {
        this.log("error", `error setting auth in ${context2}`, e);
      });
    }
    /**
     * Trigger state change callbacks with proper error handling
     * @internal
     */
    _triggerStateCallbacks(event, data) {
      try {
        this.stateChangeCallbacks[event].forEach((callback3) => {
          try {
            callback3(data);
          } catch (e) {
            this.log("error", `error in ${event} callback`, e);
          }
        });
      } catch (e) {
        this.log("error", `error triggering ${event} callbacks`, e);
      }
    }
    /**
     * Setup reconnection timer with proper configuration
     * @internal
     */
    _setupReconnectionTimer() {
      this.reconnectTimer = new Timer(async () => {
        setTimeout(async () => {
          await this._waitForAuthIfNeeded();
          if (!this.isConnected()) {
            this.connect();
          }
        }, CONNECTION_TIMEOUTS.RECONNECT_DELAY);
      }, this.reconnectAfterMs);
    }
    /**
     * Initialize client options with defaults
     * @internal
     */
    _initializeOptions(options) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j;
      this.transport = (_a = options === null || options === void 0 ? void 0 : options.transport) !== null && _a !== void 0 ? _a : null;
      this.timeout = (_b = options === null || options === void 0 ? void 0 : options.timeout) !== null && _b !== void 0 ? _b : DEFAULT_TIMEOUT;
      this.heartbeatIntervalMs = (_c = options === null || options === void 0 ? void 0 : options.heartbeatIntervalMs) !== null && _c !== void 0 ? _c : CONNECTION_TIMEOUTS.HEARTBEAT_INTERVAL;
      this.worker = (_d = options === null || options === void 0 ? void 0 : options.worker) !== null && _d !== void 0 ? _d : false;
      this.accessToken = (_e = options === null || options === void 0 ? void 0 : options.accessToken) !== null && _e !== void 0 ? _e : null;
      this.heartbeatCallback = (_f = options === null || options === void 0 ? void 0 : options.heartbeatCallback) !== null && _f !== void 0 ? _f : noop2;
      if (options === null || options === void 0 ? void 0 : options.params)
        this.params = options.params;
      if (options === null || options === void 0 ? void 0 : options.logger)
        this.logger = options.logger;
      if ((options === null || options === void 0 ? void 0 : options.logLevel) || (options === null || options === void 0 ? void 0 : options.log_level)) {
        this.logLevel = options.logLevel || options.log_level;
        this.params = Object.assign(Object.assign({}, this.params), { log_level: this.logLevel });
      }
      this.reconnectAfterMs = (_g = options === null || options === void 0 ? void 0 : options.reconnectAfterMs) !== null && _g !== void 0 ? _g : ((tries) => {
        return RECONNECT_INTERVALS[tries - 1] || DEFAULT_RECONNECT_FALLBACK;
      });
      this.encode = (_h = options === null || options === void 0 ? void 0 : options.encode) !== null && _h !== void 0 ? _h : ((payload, callback3) => {
        return callback3(JSON.stringify(payload));
      });
      this.decode = (_j = options === null || options === void 0 ? void 0 : options.decode) !== null && _j !== void 0 ? _j : this.serializer.decode.bind(this.serializer);
      if (this.worker) {
        if (typeof window !== "undefined" && !window.Worker) {
          throw new Error("Web Worker is not supported");
        }
        this.workerUrl = options === null || options === void 0 ? void 0 : options.workerUrl;
      }
    }
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/lib/errors.js
  var StorageError = class extends Error {
    constructor(message) {
      super(message);
      this.__isStorageError = true;
      this.name = "StorageError";
    }
  };
  function isStorageError(error3) {
    return typeof error3 === "object" && error3 !== null && "__isStorageError" in error3;
  }
  var StorageApiError = class extends StorageError {
    constructor(message, status2, statusCode) {
      super(message);
      this.name = "StorageApiError";
      this.status = status2;
      this.statusCode = statusCode;
    }
    toJSON() {
      return {
        name: this.name,
        message: this.message,
        status: this.status,
        statusCode: this.statusCode
      };
    }
  };
  var StorageUnknownError = class extends StorageError {
    constructor(message, originalError) {
      super(message);
      this.name = "StorageUnknownError";
      this.originalError = originalError;
    }
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/lib/helpers.js
  var __awaiter2 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var resolveFetch2 = (customFetch) => {
    let _fetch;
    if (customFetch) {
      _fetch = customFetch;
    } else if (typeof fetch === "undefined") {
      _fetch = (...args) => Promise.resolve().then(() => (init_browser(), browser_exports)).then(({ default: fetch3 }) => fetch3(...args));
    } else {
      _fetch = fetch;
    }
    return (...args) => _fetch(...args);
  };
  var resolveResponse = () => __awaiter2(void 0, void 0, void 0, function* () {
    if (typeof Response === "undefined") {
      return (yield Promise.resolve().then(() => (init_browser(), browser_exports))).Response;
    }
    return Response;
  });
  var recursiveToCamel = (item) => {
    if (Array.isArray(item)) {
      return item.map((el2) => recursiveToCamel(el2));
    } else if (typeof item === "function" || item !== Object(item)) {
      return item;
    }
    const result = {};
    Object.entries(item).forEach(([key, value]) => {
      const newKey = key.replace(/([-_][a-z])/gi, (c) => c.toUpperCase().replace(/[-_]/g, ""));
      result[newKey] = recursiveToCamel(value);
    });
    return result;
  };
  var isPlainObject = (value) => {
    if (typeof value !== "object" || value === null) {
      return false;
    }
    const prototype = Object.getPrototypeOf(value);
    return (prototype === null || prototype === Object.prototype || Object.getPrototypeOf(prototype) === null) && !(Symbol.toStringTag in value) && !(Symbol.iterator in value);
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/lib/fetch.js
  var __awaiter3 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var _getErrorMessage = (err) => err.msg || err.message || err.error_description || err.error || JSON.stringify(err);
  var handleError = (error3, reject, options) => __awaiter3(void 0, void 0, void 0, function* () {
    const Res = yield resolveResponse();
    if (error3 instanceof Res && !(options === null || options === void 0 ? void 0 : options.noResolveJson)) {
      error3.json().then((err) => {
        const status2 = error3.status || 500;
        const statusCode = (err === null || err === void 0 ? void 0 : err.statusCode) || status2 + "";
        reject(new StorageApiError(_getErrorMessage(err), status2, statusCode));
      }).catch((err) => {
        reject(new StorageUnknownError(_getErrorMessage(err), err));
      });
    } else {
      reject(new StorageUnknownError(_getErrorMessage(error3), error3));
    }
  });
  var _getRequestParams = (method, options, parameters, body) => {
    const params = { method, headers: (options === null || options === void 0 ? void 0 : options.headers) || {} };
    if (method === "GET" || !body) {
      return params;
    }
    if (isPlainObject(body)) {
      params.headers = Object.assign({ "Content-Type": "application/json" }, options === null || options === void 0 ? void 0 : options.headers);
      params.body = JSON.stringify(body);
    } else {
      params.body = body;
    }
    if (options === null || options === void 0 ? void 0 : options.duplex) {
      params.duplex = options.duplex;
    }
    return Object.assign(Object.assign({}, params), parameters);
  };
  function _handleRequest(fetcher, method, url, options, parameters, body) {
    return __awaiter3(this, void 0, void 0, function* () {
      return new Promise((resolve, reject) => {
        fetcher(url, _getRequestParams(method, options, parameters, body)).then((result) => {
          if (!result.ok)
            throw result;
          if (options === null || options === void 0 ? void 0 : options.noResolveJson)
            return result;
          return result.json();
        }).then((data) => resolve(data)).catch((error3) => handleError(error3, reject, options));
      });
    });
  }
  function get(fetcher, url, options, parameters) {
    return __awaiter3(this, void 0, void 0, function* () {
      return _handleRequest(fetcher, "GET", url, options, parameters);
    });
  }
  function post(fetcher, url, body, options, parameters) {
    return __awaiter3(this, void 0, void 0, function* () {
      return _handleRequest(fetcher, "POST", url, options, parameters, body);
    });
  }
  function put(fetcher, url, body, options, parameters) {
    return __awaiter3(this, void 0, void 0, function* () {
      return _handleRequest(fetcher, "PUT", url, options, parameters, body);
    });
  }
  function head(fetcher, url, options, parameters) {
    return __awaiter3(this, void 0, void 0, function* () {
      return _handleRequest(fetcher, "HEAD", url, Object.assign(Object.assign({}, options), { noResolveJson: true }), parameters);
    });
  }
  function remove(fetcher, url, body, options, parameters) {
    return __awaiter3(this, void 0, void 0, function* () {
      return _handleRequest(fetcher, "DELETE", url, options, parameters, body);
    });
  }

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/packages/StreamDownloadBuilder.js
  var __awaiter4 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var StreamDownloadBuilder = class {
    constructor(downloadFn, shouldThrowOnError) {
      this.downloadFn = downloadFn;
      this.shouldThrowOnError = shouldThrowOnError;
    }
    then(onfulfilled, onrejected) {
      return this.execute().then(onfulfilled, onrejected);
    }
    execute() {
      return __awaiter4(this, void 0, void 0, function* () {
        try {
          const result = yield this.downloadFn();
          return {
            data: result.body,
            error: null
          };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/packages/BlobDownloadBuilder.js
  var __awaiter5 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var BlobDownloadBuilder = class {
    constructor(downloadFn, shouldThrowOnError) {
      this.downloadFn = downloadFn;
      this.shouldThrowOnError = shouldThrowOnError;
    }
    asStream() {
      return new StreamDownloadBuilder(this.downloadFn, this.shouldThrowOnError);
    }
    then(onfulfilled, onrejected) {
      return this.execute().then(onfulfilled, onrejected);
    }
    execute() {
      return __awaiter5(this, void 0, void 0, function* () {
        try {
          const result = yield this.downloadFn();
          return {
            data: yield result.blob(),
            error: null
          };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/packages/StorageFileApi.js
  var __awaiter6 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var DEFAULT_SEARCH_OPTIONS = {
    limit: 100,
    offset: 0,
    sortBy: {
      column: "name",
      order: "asc"
    }
  };
  var DEFAULT_FILE_OPTIONS = {
    cacheControl: "3600",
    contentType: "text/plain;charset=UTF-8",
    upsert: false
  };
  var StorageFileApi = class {
    constructor(url, headers = {}, bucketId, fetch3) {
      this.shouldThrowOnError = false;
      this.url = url;
      this.headers = headers;
      this.bucketId = bucketId;
      this.fetch = resolveFetch2(fetch3);
    }
    /**
     * Enable throwing errors instead of returning them.
     */
    throwOnError() {
      this.shouldThrowOnError = true;
      return this;
    }
    /**
     * Uploads a file to an existing bucket or replaces an existing file at the specified path with a new one.
     *
     * @param method HTTP method.
     * @param path The relative file path. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to upload.
     * @param fileBody The body of the file to be stored in the bucket.
     */
    uploadOrUpdate(method, path, fileBody, fileOptions) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          let body;
          const options = Object.assign(Object.assign({}, DEFAULT_FILE_OPTIONS), fileOptions);
          let headers = Object.assign(Object.assign({}, this.headers), method === "POST" && { "x-upsert": String(options.upsert) });
          const metadata = options.metadata;
          if (typeof Blob !== "undefined" && fileBody instanceof Blob) {
            body = new FormData();
            body.append("cacheControl", options.cacheControl);
            if (metadata) {
              body.append("metadata", this.encodeMetadata(metadata));
            }
            body.append("", fileBody);
          } else if (typeof FormData !== "undefined" && fileBody instanceof FormData) {
            body = fileBody;
            body.append("cacheControl", options.cacheControl);
            if (metadata) {
              body.append("metadata", this.encodeMetadata(metadata));
            }
          } else {
            body = fileBody;
            headers["cache-control"] = `max-age=${options.cacheControl}`;
            headers["content-type"] = options.contentType;
            if (metadata) {
              headers["x-metadata"] = this.toBase64(this.encodeMetadata(metadata));
            }
          }
          if (fileOptions === null || fileOptions === void 0 ? void 0 : fileOptions.headers) {
            headers = Object.assign(Object.assign({}, headers), fileOptions.headers);
          }
          const cleanPath = this._removeEmptyFolders(path);
          const _path = this._getFinalPath(cleanPath);
          const data = yield (method == "PUT" ? put : post)(this.fetch, `${this.url}/object/${_path}`, body, Object.assign({ headers }, (options === null || options === void 0 ? void 0 : options.duplex) ? { duplex: options.duplex } : {}));
          return {
            data: { path: cleanPath, id: data.Id, fullPath: data.Key },
            error: null
          };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Uploads a file to an existing bucket.
     *
     * @param path The file path, including the file name. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to upload.
     * @param fileBody The body of the file to be stored in the bucket.
     */
    upload(path, fileBody, fileOptions) {
      return __awaiter6(this, void 0, void 0, function* () {
        return this.uploadOrUpdate("POST", path, fileBody, fileOptions);
      });
    }
    /**
     * Upload a file with a token generated from `createSignedUploadUrl`.
     * @param path The file path, including the file name. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to upload.
     * @param token The token generated from `createSignedUploadUrl`
     * @param fileBody The body of the file to be stored in the bucket.
     */
    uploadToSignedUrl(path, token, fileBody, fileOptions) {
      return __awaiter6(this, void 0, void 0, function* () {
        const cleanPath = this._removeEmptyFolders(path);
        const _path = this._getFinalPath(cleanPath);
        const url = new URL(this.url + `/object/upload/sign/${_path}`);
        url.searchParams.set("token", token);
        try {
          let body;
          const options = Object.assign({ upsert: DEFAULT_FILE_OPTIONS.upsert }, fileOptions);
          const headers = Object.assign(Object.assign({}, this.headers), { "x-upsert": String(options.upsert) });
          if (typeof Blob !== "undefined" && fileBody instanceof Blob) {
            body = new FormData();
            body.append("cacheControl", options.cacheControl);
            body.append("", fileBody);
          } else if (typeof FormData !== "undefined" && fileBody instanceof FormData) {
            body = fileBody;
            body.append("cacheControl", options.cacheControl);
          } else {
            body = fileBody;
            headers["cache-control"] = `max-age=${options.cacheControl}`;
            headers["content-type"] = options.contentType;
          }
          const data = yield put(this.fetch, url.toString(), body, { headers });
          return {
            data: { path: cleanPath, fullPath: data.Key },
            error: null
          };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Creates a signed upload URL.
     * Signed upload URLs can be used to upload files to the bucket without further authentication.
     * They are valid for 2 hours.
     * @param path The file path, including the current file name. For example `folder/image.png`.
     * @param options.upsert If set to true, allows the file to be overwritten if it already exists.
     */
    createSignedUploadUrl(path, options) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          let _path = this._getFinalPath(path);
          const headers = Object.assign({}, this.headers);
          if (options === null || options === void 0 ? void 0 : options.upsert) {
            headers["x-upsert"] = "true";
          }
          const data = yield post(this.fetch, `${this.url}/object/upload/sign/${_path}`, {}, { headers });
          const url = new URL(this.url + data.url);
          const token = url.searchParams.get("token");
          if (!token) {
            throw new StorageError("No token returned by API");
          }
          return { data: { signedUrl: url.toString(), path, token }, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Replaces an existing file at the specified path with a new one.
     *
     * @param path The relative file path. Should be of the format `folder/subfolder/filename.png`. The bucket must already exist before attempting to update.
     * @param fileBody The body of the file to be stored in the bucket.
     */
    update(path, fileBody, fileOptions) {
      return __awaiter6(this, void 0, void 0, function* () {
        return this.uploadOrUpdate("PUT", path, fileBody, fileOptions);
      });
    }
    /**
     * Moves an existing file to a new path in the same bucket.
     *
     * @param fromPath The original file path, including the current file name. For example `folder/image.png`.
     * @param toPath The new file path, including the new file name. For example `folder/image-new.png`.
     * @param options The destination options.
     */
    move(fromPath, toPath, options) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          const data = yield post(this.fetch, `${this.url}/object/move`, {
            bucketId: this.bucketId,
            sourceKey: fromPath,
            destinationKey: toPath,
            destinationBucket: options === null || options === void 0 ? void 0 : options.destinationBucket
          }, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Copies an existing file to a new path in the same bucket.
     *
     * @param fromPath The original file path, including the current file name. For example `folder/image.png`.
     * @param toPath The new file path, including the new file name. For example `folder/image-copy.png`.
     * @param options The destination options.
     */
    copy(fromPath, toPath, options) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          const data = yield post(this.fetch, `${this.url}/object/copy`, {
            bucketId: this.bucketId,
            sourceKey: fromPath,
            destinationKey: toPath,
            destinationBucket: options === null || options === void 0 ? void 0 : options.destinationBucket
          }, { headers: this.headers });
          return { data: { path: data.Key }, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Creates a signed URL. Use a signed URL to share a file for a fixed amount of time.
     *
     * @param path The file path, including the current file name. For example `folder/image.png`.
     * @param expiresIn The number of seconds until the signed URL expires. For example, `60` for a URL which is valid for one minute.
     * @param options.download triggers the file as a download if set to true. Set this parameter as the name of the file if you want to trigger the download with a different filename.
     * @param options.transform Transform the asset before serving it to the client.
     */
    createSignedUrl(path, expiresIn, options) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          let _path = this._getFinalPath(path);
          let data = yield post(this.fetch, `${this.url}/object/sign/${_path}`, Object.assign({ expiresIn }, (options === null || options === void 0 ? void 0 : options.transform) ? { transform: options.transform } : {}), { headers: this.headers });
          const downloadQueryParam = (options === null || options === void 0 ? void 0 : options.download) ? `&download=${options.download === true ? "" : options.download}` : "";
          const signedUrl = encodeURI(`${this.url}${data.signedURL}${downloadQueryParam}`);
          data = { signedUrl };
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Creates multiple signed URLs. Use a signed URL to share a file for a fixed amount of time.
     *
     * @param paths The file paths to be downloaded, including the current file names. For example `['folder/image.png', 'folder2/image2.png']`.
     * @param expiresIn The number of seconds until the signed URLs expire. For example, `60` for URLs which are valid for one minute.
     * @param options.download triggers the file as a download if set to true. Set this parameter as the name of the file if you want to trigger the download with a different filename.
     */
    createSignedUrls(paths2, expiresIn, options) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          const data = yield post(this.fetch, `${this.url}/object/sign/${this.bucketId}`, { expiresIn, paths: paths2 }, { headers: this.headers });
          const downloadQueryParam = (options === null || options === void 0 ? void 0 : options.download) ? `&download=${options.download === true ? "" : options.download}` : "";
          return {
            data: data.map((datum) => Object.assign(Object.assign({}, datum), { signedUrl: datum.signedURL ? encodeURI(`${this.url}${datum.signedURL}${downloadQueryParam}`) : null })),
            error: null
          };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Downloads a file from a private bucket. For public buckets, make a request to the URL returned from `getPublicUrl` instead.
     *
     * @param path The full path and file name of the file to be downloaded. For example `folder/image.png`.
     * @param options.transform Transform the asset before serving it to the client.
     */
    download(path, options) {
      const wantsTransformation = typeof (options === null || options === void 0 ? void 0 : options.transform) !== "undefined";
      const renderPath = wantsTransformation ? "render/image/authenticated" : "object";
      const transformationQuery = this.transformOptsToQueryString((options === null || options === void 0 ? void 0 : options.transform) || {});
      const queryString = transformationQuery ? `?${transformationQuery}` : "";
      const _path = this._getFinalPath(path);
      const downloadFn = () => get(this.fetch, `${this.url}/${renderPath}/${_path}${queryString}`, {
        headers: this.headers,
        noResolveJson: true
      });
      return new BlobDownloadBuilder(downloadFn, this.shouldThrowOnError);
    }
    /**
     * Retrieves the details of an existing file.
     * @param path
     */
    info(path) {
      return __awaiter6(this, void 0, void 0, function* () {
        const _path = this._getFinalPath(path);
        try {
          const data = yield get(this.fetch, `${this.url}/object/info/${_path}`, {
            headers: this.headers
          });
          return { data: recursiveToCamel(data), error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Checks the existence of a file.
     * @param path
     */
    exists(path) {
      return __awaiter6(this, void 0, void 0, function* () {
        const _path = this._getFinalPath(path);
        try {
          yield head(this.fetch, `${this.url}/object/${_path}`, {
            headers: this.headers
          });
          return { data: true, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3) && error3 instanceof StorageUnknownError) {
            const originalError = error3.originalError;
            if ([400, 404].includes(originalError === null || originalError === void 0 ? void 0 : originalError.status)) {
              return { data: false, error: error3 };
            }
          }
          throw error3;
        }
      });
    }
    /**
     * A simple convenience function to get the URL for an asset in a public bucket. If you do not want to use this function, you can construct the public URL by concatenating the bucket URL with the path to the asset.
     * This function does not verify if the bucket is public. If a public URL is created for a bucket which is not public, you will not be able to download the asset.
     *
     * @param path The path and name of the file to generate the public URL for. For example `folder/image.png`.
     * @param options.download Triggers the file as a download if set to true. Set this parameter as the name of the file if you want to trigger the download with a different filename.
     * @param options.transform Transform the asset before serving it to the client.
     */
    getPublicUrl(path, options) {
      const _path = this._getFinalPath(path);
      const _queryString = [];
      const downloadQueryParam = (options === null || options === void 0 ? void 0 : options.download) ? `download=${options.download === true ? "" : options.download}` : "";
      if (downloadQueryParam !== "") {
        _queryString.push(downloadQueryParam);
      }
      const wantsTransformation = typeof (options === null || options === void 0 ? void 0 : options.transform) !== "undefined";
      const renderPath = wantsTransformation ? "render/image" : "object";
      const transformationQuery = this.transformOptsToQueryString((options === null || options === void 0 ? void 0 : options.transform) || {});
      if (transformationQuery !== "") {
        _queryString.push(transformationQuery);
      }
      let queryString = _queryString.join("&");
      if (queryString !== "") {
        queryString = `?${queryString}`;
      }
      return {
        data: { publicUrl: encodeURI(`${this.url}/${renderPath}/public/${_path}${queryString}`) }
      };
    }
    /**
     * Deletes files within the same bucket
     *
     * @param paths An array of files to delete, including the path and file name. For example [`'folder/image.png'`].
     */
    remove(paths2) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          const data = yield remove(this.fetch, `${this.url}/object/${this.bucketId}`, { prefixes: paths2 }, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Get file metadata
     * @param id the file id to retrieve metadata
     */
    // async getMetadata(
    //   id: string
    // ): Promise<
    //   | {
    //       data: Metadata
    //       error: null
    //     }
    //   | {
    //       data: null
    //       error: StorageError
    //     }
    // > {
    //   try {
    //     const data = await get(this.fetch, `${this.url}/metadata/${id}`, { headers: this.headers })
    //     return { data, error: null }
    //   } catch (error) {
    //     if (isStorageError(error)) {
    //       return { data: null, error }
    //     }
    //     throw error
    //   }
    // }
    /**
     * Update file metadata
     * @param id the file id to update metadata
     * @param meta the new file metadata
     */
    // async updateMetadata(
    //   id: string,
    //   meta: Metadata
    // ): Promise<
    //   | {
    //       data: Metadata
    //       error: null
    //     }
    //   | {
    //       data: null
    //       error: StorageError
    //     }
    // > {
    //   try {
    //     const data = await post(
    //       this.fetch,
    //       `${this.url}/metadata/${id}`,
    //       { ...meta },
    //       { headers: this.headers }
    //     )
    //     return { data, error: null }
    //   } catch (error) {
    //     if (isStorageError(error)) {
    //       return { data: null, error }
    //     }
    //     throw error
    //   }
    // }
    /**
     * Lists all the files and folders within a path of the bucket.
     * @param path The folder path.
     * @param options Search options including limit (defaults to 100), offset, sortBy, and search
     */
    list(path, options, parameters) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          const body = Object.assign(Object.assign(Object.assign({}, DEFAULT_SEARCH_OPTIONS), options), { prefix: path || "" });
          const data = yield post(this.fetch, `${this.url}/object/list/${this.bucketId}`, body, { headers: this.headers }, parameters);
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * @experimental this method signature might change in the future
     * @param options search options
     * @param parameters
     */
    listV2(options, parameters) {
      return __awaiter6(this, void 0, void 0, function* () {
        try {
          const body = Object.assign({}, options);
          const data = yield post(this.fetch, `${this.url}/object/list-v2/${this.bucketId}`, body, { headers: this.headers }, parameters);
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    encodeMetadata(metadata) {
      return JSON.stringify(metadata);
    }
    toBase64(data) {
      if (typeof Buffer !== "undefined") {
        return Buffer.from(data).toString("base64");
      }
      return btoa(data);
    }
    _getFinalPath(path) {
      return `${this.bucketId}/${path.replace(/^\/+/, "")}`;
    }
    _removeEmptyFolders(path) {
      return path.replace(/^\/|\/$/g, "").replace(/\/+/g, "/");
    }
    transformOptsToQueryString(transform) {
      const params = [];
      if (transform.width) {
        params.push(`width=${transform.width}`);
      }
      if (transform.height) {
        params.push(`height=${transform.height}`);
      }
      if (transform.resize) {
        params.push(`resize=${transform.resize}`);
      }
      if (transform.format) {
        params.push(`format=${transform.format}`);
      }
      if (transform.quality) {
        params.push(`quality=${transform.quality}`);
      }
      return params.join("&");
    }
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/lib/version.js
  var version2 = "2.12.2";

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/lib/constants.js
  var DEFAULT_HEADERS = { "X-Client-Info": `storage-js/${version2}` };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/packages/StorageBucketApi.js
  var __awaiter7 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var StorageBucketApi = class {
    constructor(url, headers = {}, fetch3, opts) {
      this.shouldThrowOnError = false;
      const baseUrl = new URL(url);
      if (opts === null || opts === void 0 ? void 0 : opts.useNewHostname) {
        const isSupabaseHost = /supabase\.(co|in|red)$/.test(baseUrl.hostname);
        if (isSupabaseHost && !baseUrl.hostname.includes("storage.supabase.")) {
          baseUrl.hostname = baseUrl.hostname.replace("supabase.", "storage.supabase.");
        }
      }
      this.url = baseUrl.href;
      this.headers = Object.assign(Object.assign({}, DEFAULT_HEADERS), headers);
      this.fetch = resolveFetch2(fetch3);
    }
    /**
     * Enable throwing errors instead of returning them.
     */
    throwOnError() {
      this.shouldThrowOnError = true;
      return this;
    }
    /**
     * Retrieves the details of all Storage buckets within an existing project.
     */
    listBuckets() {
      return __awaiter7(this, void 0, void 0, function* () {
        try {
          const data = yield get(this.fetch, `${this.url}/bucket`, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Retrieves the details of an existing Storage bucket.
     *
     * @param id The unique identifier of the bucket you would like to retrieve.
     */
    getBucket(id) {
      return __awaiter7(this, void 0, void 0, function* () {
        try {
          const data = yield get(this.fetch, `${this.url}/bucket/${id}`, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Creates a new Storage bucket
     *
     * @param id A unique identifier for the bucket you are creating.
     * @param options.public The visibility of the bucket. Public buckets don't require an authorization token to download objects, but still require a valid token for all other operations. By default, buckets are private.
     * @param options.fileSizeLimit specifies the max file size in bytes that can be uploaded to this bucket.
     * The global file size limit takes precedence over this value.
     * The default value is null, which doesn't set a per bucket file size limit.
     * @param options.allowedMimeTypes specifies the allowed mime types that this bucket can accept during upload.
     * The default value is null, which allows files with all mime types to be uploaded.
     * Each mime type specified can be a wildcard, e.g. image/*, or a specific mime type, e.g. image/png.
     * @returns newly created bucket id
     * @param options.type (private-beta) specifies the bucket type. see `BucketType` for more details.
     *   - default bucket type is `STANDARD`
     */
    createBucket(id, options = {
      public: false
    }) {
      return __awaiter7(this, void 0, void 0, function* () {
        try {
          const data = yield post(this.fetch, `${this.url}/bucket`, {
            id,
            name: id,
            type: options.type,
            public: options.public,
            file_size_limit: options.fileSizeLimit,
            allowed_mime_types: options.allowedMimeTypes
          }, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Updates a Storage bucket
     *
     * @param id A unique identifier for the bucket you are updating.
     * @param options.public The visibility of the bucket. Public buckets don't require an authorization token to download objects, but still require a valid token for all other operations.
     * @param options.fileSizeLimit specifies the max file size in bytes that can be uploaded to this bucket.
     * The global file size limit takes precedence over this value.
     * The default value is null, which doesn't set a per bucket file size limit.
     * @param options.allowedMimeTypes specifies the allowed mime types that this bucket can accept during upload.
     * The default value is null, which allows files with all mime types to be uploaded.
     * Each mime type specified can be a wildcard, e.g. image/*, or a specific mime type, e.g. image/png.
     */
    updateBucket(id, options) {
      return __awaiter7(this, void 0, void 0, function* () {
        try {
          const data = yield put(this.fetch, `${this.url}/bucket/${id}`, {
            id,
            name: id,
            public: options.public,
            file_size_limit: options.fileSizeLimit,
            allowed_mime_types: options.allowedMimeTypes
          }, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Removes all objects inside a single bucket.
     *
     * @param id The unique identifier of the bucket you would like to empty.
     */
    emptyBucket(id) {
      return __awaiter7(this, void 0, void 0, function* () {
        try {
          const data = yield post(this.fetch, `${this.url}/bucket/${id}/empty`, {}, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * Deletes an existing bucket. A bucket can't be deleted with existing objects inside it.
     * You must first `empty()` the bucket.
     *
     * @param id The unique identifier of the bucket you would like to delete.
     */
    deleteBucket(id) {
      return __awaiter7(this, void 0, void 0, function* () {
        try {
          const data = yield remove(this.fetch, `${this.url}/bucket/${id}`, {}, { headers: this.headers });
          return { data, error: null };
        } catch (error3) {
          if (this.shouldThrowOnError) {
            throw error3;
          }
          if (isStorageError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
  };

  // node_modules/.pnpm/@supabase+storage-js@2.12.2/node_modules/@supabase/storage-js/dist/module/StorageClient.js
  var StorageClient = class extends StorageBucketApi {
    constructor(url, headers = {}, fetch3, opts) {
      super(url, headers, fetch3, opts);
    }
    /**
     * Perform file operation in a bucket.
     *
     * @param id The bucket id to operate on.
     */
    from(id) {
      return new StorageFileApi(this.url, this.headers, id, this.fetch);
    }
  };

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/lib/version.js
  var version3 = "2.58.0";

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/lib/constants.js
  var JS_ENV = "";
  if (typeof Deno !== "undefined") {
    JS_ENV = "deno";
  } else if (typeof document !== "undefined") {
    JS_ENV = "web";
  } else if (typeof navigator !== "undefined" && navigator.product === "ReactNative") {
    JS_ENV = "react-native";
  } else {
    JS_ENV = "node";
  }
  var DEFAULT_HEADERS2 = { "X-Client-Info": `supabase-js-${JS_ENV}/${version3}` };
  var DEFAULT_GLOBAL_OPTIONS = {
    headers: DEFAULT_HEADERS2
  };
  var DEFAULT_DB_OPTIONS = {
    schema: "public"
  };
  var DEFAULT_AUTH_OPTIONS = {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: "implicit"
  };
  var DEFAULT_REALTIME_OPTIONS = {};

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/lib/fetch.js
  init_browser();
  var __awaiter8 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var resolveFetch3 = (customFetch) => {
    let _fetch;
    if (customFetch) {
      _fetch = customFetch;
    } else if (typeof fetch === "undefined") {
      _fetch = browser_default;
    } else {
      _fetch = fetch;
    }
    return (...args) => _fetch(...args);
  };
  var resolveHeadersConstructor = () => {
    if (typeof Headers === "undefined") {
      return Headers2;
    }
    return Headers;
  };
  var fetchWithAuth = (supabaseKey, getAccessToken, customFetch) => {
    const fetch3 = resolveFetch3(customFetch);
    const HeadersConstructor = resolveHeadersConstructor();
    return (input2, init) => __awaiter8(void 0, void 0, void 0, function* () {
      var _a;
      const accessToken = (_a = yield getAccessToken()) !== null && _a !== void 0 ? _a : supabaseKey;
      let headers = new HeadersConstructor(init === null || init === void 0 ? void 0 : init.headers);
      if (!headers.has("apikey")) {
        headers.set("apikey", supabaseKey);
      }
      if (!headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${accessToken}`);
      }
      return fetch3(input2, Object.assign(Object.assign({}, init), { headers }));
    });
  };

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/lib/helpers.js
  var __awaiter9 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  function ensureTrailingSlash(url) {
    return url.endsWith("/") ? url : url + "/";
  }
  function applySettingDefaults(options, defaults) {
    var _a, _b;
    const { db: dbOptions, auth: authOptions, realtime: realtimeOptions, global: globalOptions } = options;
    const { db: DEFAULT_DB_OPTIONS2, auth: DEFAULT_AUTH_OPTIONS2, realtime: DEFAULT_REALTIME_OPTIONS2, global: DEFAULT_GLOBAL_OPTIONS2 } = defaults;
    const result = {
      db: Object.assign(Object.assign({}, DEFAULT_DB_OPTIONS2), dbOptions),
      auth: Object.assign(Object.assign({}, DEFAULT_AUTH_OPTIONS2), authOptions),
      realtime: Object.assign(Object.assign({}, DEFAULT_REALTIME_OPTIONS2), realtimeOptions),
      storage: {},
      global: Object.assign(Object.assign(Object.assign({}, DEFAULT_GLOBAL_OPTIONS2), globalOptions), { headers: Object.assign(Object.assign({}, (_a = DEFAULT_GLOBAL_OPTIONS2 === null || DEFAULT_GLOBAL_OPTIONS2 === void 0 ? void 0 : DEFAULT_GLOBAL_OPTIONS2.headers) !== null && _a !== void 0 ? _a : {}), (_b = globalOptions === null || globalOptions === void 0 ? void 0 : globalOptions.headers) !== null && _b !== void 0 ? _b : {}) }),
      accessToken: () => __awaiter9(this, void 0, void 0, function* () {
        return "";
      })
    };
    if (options.accessToken) {
      result.accessToken = options.accessToken;
    } else {
      delete result.accessToken;
    }
    return result;
  }
  function validateSupabaseUrl(supabaseUrl) {
    const trimmedUrl = supabaseUrl === null || supabaseUrl === void 0 ? void 0 : supabaseUrl.trim();
    if (!trimmedUrl) {
      throw new Error("supabaseUrl is required.");
    }
    if (!trimmedUrl.match(/^https?:\/\//i)) {
      throw new Error("Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL.");
    }
    try {
      return new URL(ensureTrailingSlash(trimmedUrl));
    } catch (_a) {
      throw Error("Invalid supabaseUrl: Provided URL is malformed.");
    }
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/version.js
  var version4 = "2.72.0";

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/constants.js
  var AUTO_REFRESH_TICK_DURATION_MS = 30 * 1e3;
  var AUTO_REFRESH_TICK_THRESHOLD = 3;
  var EXPIRY_MARGIN_MS = AUTO_REFRESH_TICK_THRESHOLD * AUTO_REFRESH_TICK_DURATION_MS;
  var GOTRUE_URL = "http://localhost:9999";
  var STORAGE_KEY = "supabase.auth.token";
  var DEFAULT_HEADERS3 = { "X-Client-Info": `gotrue-js/${version4}` };
  var API_VERSION_HEADER_NAME = "X-Supabase-Api-Version";
  var API_VERSIONS = {
    "2024-01-01": {
      timestamp: Date.parse("2024-01-01T00:00:00.0Z"),
      name: "2024-01-01"
    }
  };
  var BASE64URL_REGEX = /^([a-z0-9_-]{4})*($|[a-z0-9_-]{3}$|[a-z0-9_-]{2}$)$/i;
  var JWKS_TTL = 10 * 60 * 1e3;

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/errors.js
  var AuthError = class extends Error {
    constructor(message, status2, code2) {
      super(message);
      this.__isAuthError = true;
      this.name = "AuthError";
      this.status = status2;
      this.code = code2;
    }
  };
  function isAuthError(error3) {
    return typeof error3 === "object" && error3 !== null && "__isAuthError" in error3;
  }
  var AuthApiError = class extends AuthError {
    constructor(message, status2, code2) {
      super(message, status2, code2);
      this.name = "AuthApiError";
      this.status = status2;
      this.code = code2;
    }
  };
  function isAuthApiError(error3) {
    return isAuthError(error3) && error3.name === "AuthApiError";
  }
  var AuthUnknownError = class extends AuthError {
    constructor(message, originalError) {
      super(message);
      this.name = "AuthUnknownError";
      this.originalError = originalError;
    }
  };
  var CustomAuthError = class extends AuthError {
    constructor(message, name, status2, code2) {
      super(message, status2, code2);
      this.name = name;
      this.status = status2;
    }
  };
  var AuthSessionMissingError = class extends CustomAuthError {
    constructor() {
      super("Auth session missing!", "AuthSessionMissingError", 400, void 0);
    }
  };
  function isAuthSessionMissingError(error3) {
    return isAuthError(error3) && error3.name === "AuthSessionMissingError";
  }
  var AuthInvalidTokenResponseError = class extends CustomAuthError {
    constructor() {
      super("Auth session or user missing", "AuthInvalidTokenResponseError", 500, void 0);
    }
  };
  var AuthInvalidCredentialsError = class extends CustomAuthError {
    constructor(message) {
      super(message, "AuthInvalidCredentialsError", 400, void 0);
    }
  };
  var AuthImplicitGrantRedirectError = class extends CustomAuthError {
    constructor(message, details = null) {
      super(message, "AuthImplicitGrantRedirectError", 500, void 0);
      this.details = null;
      this.details = details;
    }
    toJSON() {
      return {
        name: this.name,
        message: this.message,
        status: this.status,
        details: this.details
      };
    }
  };
  function isAuthImplicitGrantRedirectError(error3) {
    return isAuthError(error3) && error3.name === "AuthImplicitGrantRedirectError";
  }
  var AuthPKCEGrantCodeExchangeError = class extends CustomAuthError {
    constructor(message, details = null) {
      super(message, "AuthPKCEGrantCodeExchangeError", 500, void 0);
      this.details = null;
      this.details = details;
    }
    toJSON() {
      return {
        name: this.name,
        message: this.message,
        status: this.status,
        details: this.details
      };
    }
  };
  var AuthRetryableFetchError = class extends CustomAuthError {
    constructor(message, status2) {
      super(message, "AuthRetryableFetchError", status2, void 0);
    }
  };
  function isAuthRetryableFetchError(error3) {
    return isAuthError(error3) && error3.name === "AuthRetryableFetchError";
  }
  var AuthWeakPasswordError = class extends CustomAuthError {
    constructor(message, status2, reasons2) {
      super(message, "AuthWeakPasswordError", status2, "weak_password");
      this.reasons = reasons2;
    }
  };
  var AuthInvalidJwtError = class extends CustomAuthError {
    constructor(message) {
      super(message, "AuthInvalidJwtError", 400, "invalid_jwt");
    }
  };

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/base64url.js
  var TO_BASE64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".split("");
  var IGNORE_BASE64URL = " 	\n\r=".split("");
  var FROM_BASE64URL = (() => {
    const charMap = new Array(128);
    for (let i = 0; i < charMap.length; i += 1) {
      charMap[i] = -1;
    }
    for (let i = 0; i < IGNORE_BASE64URL.length; i += 1) {
      charMap[IGNORE_BASE64URL[i].charCodeAt(0)] = -2;
    }
    for (let i = 0; i < TO_BASE64URL.length; i += 1) {
      charMap[TO_BASE64URL[i].charCodeAt(0)] = i;
    }
    return charMap;
  })();
  function byteToBase64URL(byte, state2, emit3) {
    if (byte !== null) {
      state2.queue = state2.queue << 8 | byte;
      state2.queuedBits += 8;
      while (state2.queuedBits >= 6) {
        const pos = state2.queue >> state2.queuedBits - 6 & 63;
        emit3(TO_BASE64URL[pos]);
        state2.queuedBits -= 6;
      }
    } else if (state2.queuedBits > 0) {
      state2.queue = state2.queue << 6 - state2.queuedBits;
      state2.queuedBits = 6;
      while (state2.queuedBits >= 6) {
        const pos = state2.queue >> state2.queuedBits - 6 & 63;
        emit3(TO_BASE64URL[pos]);
        state2.queuedBits -= 6;
      }
    }
  }
  function byteFromBase64URL(charCode, state2, emit3) {
    const bits = FROM_BASE64URL[charCode];
    if (bits > -1) {
      state2.queue = state2.queue << 6 | bits;
      state2.queuedBits += 6;
      while (state2.queuedBits >= 8) {
        emit3(state2.queue >> state2.queuedBits - 8 & 255);
        state2.queuedBits -= 8;
      }
    } else if (bits === -2) {
      return;
    } else {
      throw new Error(`Invalid Base64-URL character "${String.fromCharCode(charCode)}"`);
    }
  }
  function stringFromBase64URL(str) {
    const conv = [];
    const utf8Emit = (codepoint) => {
      conv.push(String.fromCodePoint(codepoint));
    };
    const utf8State = {
      utf8seq: 0,
      codepoint: 0
    };
    const b64State = { queue: 0, queuedBits: 0 };
    const byteEmit = (byte) => {
      stringFromUTF8(byte, utf8State, utf8Emit);
    };
    for (let i = 0; i < str.length; i += 1) {
      byteFromBase64URL(str.charCodeAt(i), b64State, byteEmit);
    }
    return conv.join("");
  }
  function codepointToUTF8(codepoint, emit3) {
    if (codepoint <= 127) {
      emit3(codepoint);
      return;
    } else if (codepoint <= 2047) {
      emit3(192 | codepoint >> 6);
      emit3(128 | codepoint & 63);
      return;
    } else if (codepoint <= 65535) {
      emit3(224 | codepoint >> 12);
      emit3(128 | codepoint >> 6 & 63);
      emit3(128 | codepoint & 63);
      return;
    } else if (codepoint <= 1114111) {
      emit3(240 | codepoint >> 18);
      emit3(128 | codepoint >> 12 & 63);
      emit3(128 | codepoint >> 6 & 63);
      emit3(128 | codepoint & 63);
      return;
    }
    throw new Error(`Unrecognized Unicode codepoint: ${codepoint.toString(16)}`);
  }
  function stringToUTF8(str, emit3) {
    for (let i = 0; i < str.length; i += 1) {
      let codepoint = str.charCodeAt(i);
      if (codepoint > 55295 && codepoint <= 56319) {
        const highSurrogate = (codepoint - 55296) * 1024 & 65535;
        const lowSurrogate = str.charCodeAt(i + 1) - 56320 & 65535;
        codepoint = (lowSurrogate | highSurrogate) + 65536;
        i += 1;
      }
      codepointToUTF8(codepoint, emit3);
    }
  }
  function stringFromUTF8(byte, state2, emit3) {
    if (state2.utf8seq === 0) {
      if (byte <= 127) {
        emit3(byte);
        return;
      }
      for (let leadingBit = 1; leadingBit < 6; leadingBit += 1) {
        if ((byte >> 7 - leadingBit & 1) === 0) {
          state2.utf8seq = leadingBit;
          break;
        }
      }
      if (state2.utf8seq === 2) {
        state2.codepoint = byte & 31;
      } else if (state2.utf8seq === 3) {
        state2.codepoint = byte & 15;
      } else if (state2.utf8seq === 4) {
        state2.codepoint = byte & 7;
      } else {
        throw new Error("Invalid UTF-8 sequence");
      }
      state2.utf8seq -= 1;
    } else if (state2.utf8seq > 0) {
      if (byte <= 127) {
        throw new Error("Invalid UTF-8 sequence");
      }
      state2.codepoint = state2.codepoint << 6 | byte & 63;
      state2.utf8seq -= 1;
      if (state2.utf8seq === 0) {
        emit3(state2.codepoint);
      }
    }
  }
  function base64UrlToUint8Array(str) {
    const result = [];
    const state2 = { queue: 0, queuedBits: 0 };
    const onByte = (byte) => {
      result.push(byte);
    };
    for (let i = 0; i < str.length; i += 1) {
      byteFromBase64URL(str.charCodeAt(i), state2, onByte);
    }
    return new Uint8Array(result);
  }
  function stringToUint8Array(str) {
    const result = [];
    stringToUTF8(str, (byte) => result.push(byte));
    return new Uint8Array(result);
  }
  function bytesToBase64URL(bytes) {
    const result = [];
    const state2 = { queue: 0, queuedBits: 0 };
    const onChar = (char) => {
      result.push(char);
    };
    bytes.forEach((byte) => byteToBase64URL(byte, state2, onChar));
    byteToBase64URL(null, state2, onChar);
    return result.join("");
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/helpers.js
  function expiresAt(expiresIn) {
    const timeNow = Math.round(Date.now() / 1e3);
    return timeNow + expiresIn;
  }
  function uuid() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c == "x" ? r : r & 3 | 8;
      return v.toString(16);
    });
  }
  var isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined";
  var localStorageWriteTests = {
    tested: false,
    writable: false
  };
  var supportsLocalStorage = () => {
    if (!isBrowser()) {
      return false;
    }
    try {
      if (typeof globalThis.localStorage !== "object") {
        return false;
      }
    } catch (e) {
      return false;
    }
    if (localStorageWriteTests.tested) {
      return localStorageWriteTests.writable;
    }
    const randomKey = `lswt-${Math.random()}${Math.random()}`;
    try {
      globalThis.localStorage.setItem(randomKey, randomKey);
      globalThis.localStorage.removeItem(randomKey);
      localStorageWriteTests.tested = true;
      localStorageWriteTests.writable = true;
    } catch (e) {
      localStorageWriteTests.tested = true;
      localStorageWriteTests.writable = false;
    }
    return localStorageWriteTests.writable;
  };
  function parseParametersFromURL(href) {
    const result = {};
    const url = new URL(href);
    if (url.hash && url.hash[0] === "#") {
      try {
        const hashSearchParams = new URLSearchParams(url.hash.substring(1));
        hashSearchParams.forEach((value, key) => {
          result[key] = value;
        });
      } catch (e) {
      }
    }
    url.searchParams.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }
  var resolveFetch4 = (customFetch) => {
    let _fetch;
    if (customFetch) {
      _fetch = customFetch;
    } else if (typeof fetch === "undefined") {
      _fetch = (...args) => Promise.resolve().then(() => (init_browser(), browser_exports)).then(({ default: fetch3 }) => fetch3(...args));
    } else {
      _fetch = fetch;
    }
    return (...args) => _fetch(...args);
  };
  var looksLikeFetchResponse = (maybeResponse) => {
    return typeof maybeResponse === "object" && maybeResponse !== null && "status" in maybeResponse && "ok" in maybeResponse && "json" in maybeResponse && typeof maybeResponse.json === "function";
  };
  var setItemAsync = async (storage, key, data) => {
    await storage.setItem(key, JSON.stringify(data));
  };
  var getItemAsync = async (storage, key) => {
    const value = await storage.getItem(key);
    if (!value) {
      return null;
    }
    try {
      return JSON.parse(value);
    } catch (_a) {
      return value;
    }
  };
  var removeItemAsync = async (storage, key) => {
    await storage.removeItem(key);
  };
  var Deferred = class _Deferred {
    constructor() {
      ;
      this.promise = new _Deferred.promiseConstructor((res, rej) => {
        ;
        this.resolve = res;
        this.reject = rej;
      });
    }
  };
  Deferred.promiseConstructor = Promise;
  function decodeJWT(token) {
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new AuthInvalidJwtError("Invalid JWT structure");
    }
    for (let i = 0; i < parts.length; i++) {
      if (!BASE64URL_REGEX.test(parts[i])) {
        throw new AuthInvalidJwtError("JWT not in base64url format");
      }
    }
    const data = {
      // using base64url lib
      header: JSON.parse(stringFromBase64URL(parts[0])),
      payload: JSON.parse(stringFromBase64URL(parts[1])),
      signature: base64UrlToUint8Array(parts[2]),
      raw: {
        header: parts[0],
        payload: parts[1]
      }
    };
    return data;
  }
  async function sleep(time) {
    return await new Promise((accept) => {
      setTimeout(() => accept(null), time);
    });
  }
  function retryable(fn, isRetryable) {
    const promise = new Promise((accept, reject) => {
      ;
      (async () => {
        for (let attempt = 0; attempt < Infinity; attempt++) {
          try {
            const result = await fn(attempt);
            if (!isRetryable(attempt, null, result)) {
              accept(result);
              return;
            }
          } catch (e) {
            if (!isRetryable(attempt, e)) {
              reject(e);
              return;
            }
          }
        }
      })();
    });
    return promise;
  }
  function dec2hex(dec) {
    return ("0" + dec.toString(16)).substr(-2);
  }
  function generatePKCEVerifier() {
    const verifierLength = 56;
    const array = new Uint32Array(verifierLength);
    if (typeof crypto === "undefined") {
      const charSet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
      const charSetLen = charSet.length;
      let verifier = "";
      for (let i = 0; i < verifierLength; i++) {
        verifier += charSet.charAt(Math.floor(Math.random() * charSetLen));
      }
      return verifier;
    }
    crypto.getRandomValues(array);
    return Array.from(array, dec2hex).join("");
  }
  async function sha256(randomString) {
    const encoder = new TextEncoder();
    const encodedData = encoder.encode(randomString);
    const hash = await crypto.subtle.digest("SHA-256", encodedData);
    const bytes = new Uint8Array(hash);
    return Array.from(bytes).map((c) => String.fromCharCode(c)).join("");
  }
  async function generatePKCEChallenge(verifier) {
    const hasCryptoSupport = typeof crypto !== "undefined" && typeof crypto.subtle !== "undefined" && typeof TextEncoder !== "undefined";
    if (!hasCryptoSupport) {
      console.warn("WebCrypto API is not supported. Code challenge method will default to use plain instead of sha256.");
      return verifier;
    }
    const hashed = await sha256(verifier);
    return btoa(hashed).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  async function getCodeChallengeAndMethod(storage, storageKey, isPasswordRecovery = false) {
    const codeVerifier = generatePKCEVerifier();
    let storedCodeVerifier = codeVerifier;
    if (isPasswordRecovery) {
      storedCodeVerifier += "/PASSWORD_RECOVERY";
    }
    await setItemAsync(storage, `${storageKey}-code-verifier`, storedCodeVerifier);
    const codeChallenge = await generatePKCEChallenge(codeVerifier);
    const codeChallengeMethod = codeVerifier === codeChallenge ? "plain" : "s256";
    return [codeChallenge, codeChallengeMethod];
  }
  var API_VERSION_REGEX = /^2[0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|1[0-9]|2[0-9]|3[0-1])$/i;
  function parseResponseAPIVersion(response) {
    const apiVersion = response.headers.get(API_VERSION_HEADER_NAME);
    if (!apiVersion) {
      return null;
    }
    if (!apiVersion.match(API_VERSION_REGEX)) {
      return null;
    }
    try {
      const date = /* @__PURE__ */ new Date(`${apiVersion}T00:00:00.0Z`);
      return date;
    } catch (e) {
      return null;
    }
  }
  function validateExp(exp) {
    if (!exp) {
      throw new Error("Missing exp claim");
    }
    const timeNow = Math.floor(Date.now() / 1e3);
    if (exp <= timeNow) {
      throw new Error("JWT has expired");
    }
  }
  function getAlgorithm(alg) {
    switch (alg) {
      case "RS256":
        return {
          name: "RSASSA-PKCS1-v1_5",
          hash: { name: "SHA-256" }
        };
      case "ES256":
        return {
          name: "ECDSA",
          namedCurve: "P-256",
          hash: { name: "SHA-256" }
        };
      default:
        throw new Error("Invalid alg claim");
    }
  }
  var UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  function validateUUID(str) {
    if (!UUID_REGEX.test(str)) {
      throw new Error("@supabase/auth-js: Expected parameter to be UUID but is not");
    }
  }
  function userNotAvailableProxy() {
    const proxyTarget = {};
    return new Proxy(proxyTarget, {
      get: (target2, prop) => {
        if (prop === "__isUserNotAvailableProxy") {
          return true;
        }
        if (typeof prop === "symbol") {
          const sProp = prop.toString();
          if (sProp === "Symbol(Symbol.toPrimitive)" || sProp === "Symbol(Symbol.toStringTag)" || sProp === "Symbol(util.inspect.custom)") {
            return void 0;
          }
        }
        throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Accessing the "${prop}" property of the session object is not supported. Please use getUser() instead.`);
      },
      set: (_target, prop) => {
        throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Setting the "${prop}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`);
      },
      deleteProperty: (_target, prop) => {
        throw new Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Deleting the "${prop}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`);
      }
    });
  }
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/fetch.js
  var __rest = function(s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
      t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
      for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
        if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
          t[p[i]] = s[p[i]];
      }
    return t;
  };
  var _getErrorMessage2 = (err) => err.msg || err.message || err.error_description || err.error || JSON.stringify(err);
  var NETWORK_ERROR_CODES = [502, 503, 504];
  async function handleError2(error3) {
    var _a;
    if (!looksLikeFetchResponse(error3)) {
      throw new AuthRetryableFetchError(_getErrorMessage2(error3), 0);
    }
    if (NETWORK_ERROR_CODES.includes(error3.status)) {
      throw new AuthRetryableFetchError(_getErrorMessage2(error3), error3.status);
    }
    let data;
    try {
      data = await error3.json();
    } catch (e) {
      throw new AuthUnknownError(_getErrorMessage2(e), e);
    }
    let errorCode = void 0;
    const responseAPIVersion = parseResponseAPIVersion(error3);
    if (responseAPIVersion && responseAPIVersion.getTime() >= API_VERSIONS["2024-01-01"].timestamp && typeof data === "object" && data && typeof data.code === "string") {
      errorCode = data.code;
    } else if (typeof data === "object" && data && typeof data.error_code === "string") {
      errorCode = data.error_code;
    }
    if (!errorCode) {
      if (typeof data === "object" && data && typeof data.weak_password === "object" && data.weak_password && Array.isArray(data.weak_password.reasons) && data.weak_password.reasons.length && data.weak_password.reasons.reduce((a, i) => a && typeof i === "string", true)) {
        throw new AuthWeakPasswordError(_getErrorMessage2(data), error3.status, data.weak_password.reasons);
      }
    } else if (errorCode === "weak_password") {
      throw new AuthWeakPasswordError(_getErrorMessage2(data), error3.status, ((_a = data.weak_password) === null || _a === void 0 ? void 0 : _a.reasons) || []);
    } else if (errorCode === "session_not_found") {
      throw new AuthSessionMissingError();
    }
    throw new AuthApiError(_getErrorMessage2(data), error3.status || 500, errorCode);
  }
  var _getRequestParams2 = (method, options, parameters, body) => {
    const params = { method, headers: (options === null || options === void 0 ? void 0 : options.headers) || {} };
    if (method === "GET") {
      return params;
    }
    params.headers = Object.assign({ "Content-Type": "application/json;charset=UTF-8" }, options === null || options === void 0 ? void 0 : options.headers);
    params.body = JSON.stringify(body);
    return Object.assign(Object.assign({}, params), parameters);
  };
  async function _request(fetcher, method, url, options) {
    var _a;
    const headers = Object.assign({}, options === null || options === void 0 ? void 0 : options.headers);
    if (!headers[API_VERSION_HEADER_NAME]) {
      headers[API_VERSION_HEADER_NAME] = API_VERSIONS["2024-01-01"].name;
    }
    if (options === null || options === void 0 ? void 0 : options.jwt) {
      headers["Authorization"] = `Bearer ${options.jwt}`;
    }
    const qs = (_a = options === null || options === void 0 ? void 0 : options.query) !== null && _a !== void 0 ? _a : {};
    if (options === null || options === void 0 ? void 0 : options.redirectTo) {
      qs["redirect_to"] = options.redirectTo;
    }
    const queryString = Object.keys(qs).length ? "?" + new URLSearchParams(qs).toString() : "";
    const data = await _handleRequest2(fetcher, method, url + queryString, {
      headers,
      noResolveJson: options === null || options === void 0 ? void 0 : options.noResolveJson
    }, {}, options === null || options === void 0 ? void 0 : options.body);
    return (options === null || options === void 0 ? void 0 : options.xform) ? options === null || options === void 0 ? void 0 : options.xform(data) : { data: Object.assign({}, data), error: null };
  }
  async function _handleRequest2(fetcher, method, url, options, parameters, body) {
    const requestParams = _getRequestParams2(method, options, parameters, body);
    let result;
    try {
      result = await fetcher(url, Object.assign({}, requestParams));
    } catch (e) {
      console.error(e);
      throw new AuthRetryableFetchError(_getErrorMessage2(e), 0);
    }
    if (!result.ok) {
      await handleError2(result);
    }
    if (options === null || options === void 0 ? void 0 : options.noResolveJson) {
      return result;
    }
    try {
      return await result.json();
    } catch (e) {
      await handleError2(e);
    }
  }
  function _sessionResponse(data) {
    var _a;
    let session = null;
    if (hasSession(data)) {
      session = Object.assign({}, data);
      if (!data.expires_at) {
        session.expires_at = expiresAt(data.expires_in);
      }
    }
    const user = (_a = data.user) !== null && _a !== void 0 ? _a : data;
    return { data: { session, user }, error: null };
  }
  function _sessionResponsePassword(data) {
    const response = _sessionResponse(data);
    if (!response.error && data.weak_password && typeof data.weak_password === "object" && Array.isArray(data.weak_password.reasons) && data.weak_password.reasons.length && data.weak_password.message && typeof data.weak_password.message === "string" && data.weak_password.reasons.reduce((a, i) => a && typeof i === "string", true)) {
      response.data.weak_password = data.weak_password;
    }
    return response;
  }
  function _userResponse(data) {
    var _a;
    const user = (_a = data.user) !== null && _a !== void 0 ? _a : data;
    return { data: { user }, error: null };
  }
  function _ssoResponse(data) {
    return { data, error: null };
  }
  function _generateLinkResponse(data) {
    const { action_link, email_otp, hashed_token, redirect_to, verification_type } = data, rest = __rest(data, ["action_link", "email_otp", "hashed_token", "redirect_to", "verification_type"]);
    const properties = {
      action_link,
      email_otp,
      hashed_token,
      redirect_to,
      verification_type
    };
    const user = Object.assign({}, rest);
    return {
      data: {
        properties,
        user
      },
      error: null
    };
  }
  function _noResolveJsonResponse(data) {
    return data;
  }
  function hasSession(data) {
    return data.access_token && data.refresh_token && data.expires_in;
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/types.js
  var SIGN_OUT_SCOPES = ["global", "local", "others"];

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/GoTrueAdminApi.js
  var __rest2 = function(s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
      t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
      for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
        if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
          t[p[i]] = s[p[i]];
      }
    return t;
  };
  var GoTrueAdminApi = class {
    constructor({ url = "", headers = {}, fetch: fetch3 }) {
      this.url = url;
      this.headers = headers;
      this.fetch = resolveFetch4(fetch3);
      this.mfa = {
        listFactors: this._listFactors.bind(this),
        deleteFactor: this._deleteFactor.bind(this)
      };
    }
    /**
     * Removes a logged-in session.
     * @param jwt A valid, logged-in JWT.
     * @param scope The logout sope.
     */
    async signOut(jwt, scope = SIGN_OUT_SCOPES[0]) {
      if (SIGN_OUT_SCOPES.indexOf(scope) < 0) {
        throw new Error(`@supabase/auth-js: Parameter scope must be one of ${SIGN_OUT_SCOPES.join(", ")}`);
      }
      try {
        await _request(this.fetch, "POST", `${this.url}/logout?scope=${scope}`, {
          headers: this.headers,
          jwt,
          noResolveJson: true
        });
        return { data: null, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Sends an invite link to an email address.
     * @param email The email address of the user.
     * @param options Additional options to be included when inviting.
     */
    async inviteUserByEmail(email, options = {}) {
      try {
        return await _request(this.fetch, "POST", `${this.url}/invite`, {
          body: { email, data: options.data },
          headers: this.headers,
          redirectTo: options.redirectTo,
          xform: _userResponse
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Generates email links and OTPs to be sent via a custom email provider.
     * @param email The user's email.
     * @param options.password User password. For signup only.
     * @param options.data Optional user metadata. For signup only.
     * @param options.redirectTo The redirect url which should be appended to the generated link
     */
    async generateLink(params) {
      try {
        const { options } = params, rest = __rest2(params, ["options"]);
        const body = Object.assign(Object.assign({}, rest), options);
        if ("newEmail" in rest) {
          body.new_email = rest === null || rest === void 0 ? void 0 : rest.newEmail;
          delete body["newEmail"];
        }
        return await _request(this.fetch, "POST", `${this.url}/admin/generate_link`, {
          body,
          headers: this.headers,
          xform: _generateLinkResponse,
          redirectTo: options === null || options === void 0 ? void 0 : options.redirectTo
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return {
            data: {
              properties: null,
              user: null
            },
            error: error3
          };
        }
        throw error3;
      }
    }
    // User Admin API
    /**
     * Creates a new user.
     * This function should only be called on a server. Never expose your `service_role` key in the browser.
     */
    async createUser(attributes) {
      try {
        return await _request(this.fetch, "POST", `${this.url}/admin/users`, {
          body: attributes,
          headers: this.headers,
          xform: _userResponse
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Get a list of users.
     *
     * This function should only be called on a server. Never expose your `service_role` key in the browser.
     * @param params An object which supports `page` and `perPage` as numbers, to alter the paginated results.
     */
    async listUsers(params) {
      var _a, _b, _c, _d, _e, _f, _g;
      try {
        const pagination = { nextPage: null, lastPage: 0, total: 0 };
        const response = await _request(this.fetch, "GET", `${this.url}/admin/users`, {
          headers: this.headers,
          noResolveJson: true,
          query: {
            page: (_b = (_a = params === null || params === void 0 ? void 0 : params.page) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : "",
            per_page: (_d = (_c = params === null || params === void 0 ? void 0 : params.perPage) === null || _c === void 0 ? void 0 : _c.toString()) !== null && _d !== void 0 ? _d : ""
          },
          xform: _noResolveJsonResponse
        });
        if (response.error)
          throw response.error;
        const users = await response.json();
        const total = (_e = response.headers.get("x-total-count")) !== null && _e !== void 0 ? _e : 0;
        const links = (_g = (_f = response.headers.get("link")) === null || _f === void 0 ? void 0 : _f.split(",")) !== null && _g !== void 0 ? _g : [];
        if (links.length > 0) {
          links.forEach((link) => {
            const page2 = parseInt(link.split(";")[0].split("=")[1].substring(0, 1));
            const rel = JSON.parse(link.split(";")[1].split("=")[1]);
            pagination[`${rel}Page`] = page2;
          });
          pagination.total = parseInt(total);
        }
        return { data: Object.assign(Object.assign({}, users), pagination), error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { users: [] }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Get user by id.
     *
     * @param uid The user's unique identifier
     *
     * This function should only be called on a server. Never expose your `service_role` key in the browser.
     */
    async getUserById(uid) {
      validateUUID(uid);
      try {
        return await _request(this.fetch, "GET", `${this.url}/admin/users/${uid}`, {
          headers: this.headers,
          xform: _userResponse
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Updates the user data.
     *
     * @param attributes The data you want to update.
     *
     * This function should only be called on a server. Never expose your `service_role` key in the browser.
     */
    async updateUserById(uid, attributes) {
      validateUUID(uid);
      try {
        return await _request(this.fetch, "PUT", `${this.url}/admin/users/${uid}`, {
          body: attributes,
          headers: this.headers,
          xform: _userResponse
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Delete a user. Requires a `service_role` key.
     *
     * @param id The user id you want to remove.
     * @param shouldSoftDelete If true, then the user will be soft-deleted from the auth schema. Soft deletion allows user identification from the hashed user ID but is not reversible.
     * Defaults to false for backward compatibility.
     *
     * This function should only be called on a server. Never expose your `service_role` key in the browser.
     */
    async deleteUser(id, shouldSoftDelete = false) {
      validateUUID(id);
      try {
        return await _request(this.fetch, "DELETE", `${this.url}/admin/users/${id}`, {
          headers: this.headers,
          body: {
            should_soft_delete: shouldSoftDelete
          },
          xform: _userResponse
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    async _listFactors(params) {
      validateUUID(params.userId);
      try {
        const { data, error: error3 } = await _request(this.fetch, "GET", `${this.url}/admin/users/${params.userId}/factors`, {
          headers: this.headers,
          xform: (factors) => {
            return { data: { factors }, error: null };
          }
        });
        return { data, error: error3 };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    async _deleteFactor(params) {
      validateUUID(params.userId);
      validateUUID(params.id);
      try {
        const data = await _request(this.fetch, "DELETE", `${this.url}/admin/users/${params.userId}/factors/${params.id}`, {
          headers: this.headers
        });
        return { data, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
  };

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/local-storage.js
  function memoryLocalStorageAdapter(store = {}) {
    return {
      getItem: (key) => {
        return store[key] || null;
      },
      setItem: (key, value) => {
        store[key] = value;
      },
      removeItem: (key) => {
        delete store[key];
      }
    };
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/polyfills.js
  function polyfillGlobalThis() {
    if (typeof globalThis === "object")
      return;
    try {
      Object.defineProperty(Object.prototype, "__magic__", {
        get: function() {
          return this;
        },
        configurable: true
      });
      __magic__.globalThis = __magic__;
      delete Object.prototype.__magic__;
    } catch (e) {
      if (typeof self !== "undefined") {
        self.globalThis = self;
      }
    }
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/locks.js
  var internals = {
    /**
     * @experimental
     */
    debug: !!(globalThis && supportsLocalStorage() && globalThis.localStorage && globalThis.localStorage.getItem("supabase.gotrue-js.locks.debug") === "true")
  };
  var LockAcquireTimeoutError = class extends Error {
    constructor(message) {
      super(message);
      this.isAcquireTimeout = true;
    }
  };
  var NavigatorLockAcquireTimeoutError = class extends LockAcquireTimeoutError {
  };
  async function navigatorLock(name, acquireTimeout, fn) {
    if (internals.debug) {
      console.log("@supabase/gotrue-js: navigatorLock: acquire lock", name, acquireTimeout);
    }
    const abortController = new globalThis.AbortController();
    if (acquireTimeout > 0) {
      setTimeout(() => {
        abortController.abort();
        if (internals.debug) {
          console.log("@supabase/gotrue-js: navigatorLock acquire timed out", name);
        }
      }, acquireTimeout);
    }
    return await Promise.resolve().then(() => globalThis.navigator.locks.request(name, acquireTimeout === 0 ? {
      mode: "exclusive",
      ifAvailable: true
    } : {
      mode: "exclusive",
      signal: abortController.signal
    }, async (lock) => {
      if (lock) {
        if (internals.debug) {
          console.log("@supabase/gotrue-js: navigatorLock: acquired", name, lock.name);
        }
        try {
          return await fn();
        } finally {
          if (internals.debug) {
            console.log("@supabase/gotrue-js: navigatorLock: released", name, lock.name);
          }
        }
      } else {
        if (acquireTimeout === 0) {
          if (internals.debug) {
            console.log("@supabase/gotrue-js: navigatorLock: not immediately available", name);
          }
          throw new NavigatorLockAcquireTimeoutError(`Acquiring an exclusive Navigator LockManager lock "${name}" immediately failed`);
        } else {
          if (internals.debug) {
            try {
              const result = await globalThis.navigator.locks.query();
              console.log("@supabase/gotrue-js: Navigator LockManager state", JSON.stringify(result, null, "  "));
            } catch (e) {
              console.warn("@supabase/gotrue-js: Error when querying Navigator LockManager state", e);
            }
          }
          console.warn("@supabase/gotrue-js: Navigator LockManager returned a null lock when using #request without ifAvailable set to true, it appears this browser is not following the LockManager spec https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request");
          return await fn();
        }
      }
    }));
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/lib/web3/ethereum.js
  function getAddress(address) {
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      throw new Error(`@supabase/auth-js: Address "${address}" is invalid.`);
    }
    return address.toLowerCase();
  }
  function fromHex(hex) {
    return parseInt(hex, 16);
  }
  function toHex(value) {
    const bytes = new TextEncoder().encode(value);
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return "0x" + hex;
  }
  function createSiweMessage(parameters) {
    var _a;
    const { chainId, domain, expirationTime, issuedAt = /* @__PURE__ */ new Date(), nonce, notBefore, requestId, resources, scheme, uri, version: version5 } = parameters;
    {
      if (!Number.isInteger(chainId))
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "chainId". Chain ID must be a EIP-155 chain ID. Provided value: ${chainId}`);
      if (!domain)
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "domain". Domain must be provided.`);
      if (nonce && nonce.length < 8)
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "nonce". Nonce must be at least 8 characters. Provided value: ${nonce}`);
      if (!uri)
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "uri". URI must be provided.`);
      if (version5 !== "1")
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "version". Version must be '1'. Provided value: ${version5}`);
      if ((_a = parameters.statement) === null || _a === void 0 ? void 0 : _a.includes("\n"))
        throw new Error(`@supabase/auth-js: Invalid SIWE message field "statement". Statement must not include '\\n'. Provided value: ${parameters.statement}`);
    }
    const address = getAddress(parameters.address);
    const origin = scheme ? `${scheme}://${domain}` : domain;
    const statement = parameters.statement ? `${parameters.statement}
` : "";
    const prefix = `${origin} wants you to sign in with your Ethereum account:
${address}

${statement}`;
    let suffix = `URI: ${uri}
Version: ${version5}
Chain ID: ${chainId}${nonce ? `
Nonce: ${nonce}` : ""}
Issued At: ${issuedAt.toISOString()}`;
    if (expirationTime)
      suffix += `
Expiration Time: ${expirationTime.toISOString()}`;
    if (notBefore)
      suffix += `
Not Before: ${notBefore.toISOString()}`;
    if (requestId)
      suffix += `
Request ID: ${requestId}`;
    if (resources) {
      let content = "\nResources:";
      for (const resource of resources) {
        if (!resource || typeof resource !== "string")
          throw new Error(`@supabase/auth-js: Invalid SIWE message field "resources". Every resource must be a valid string. Provided value: ${resource}`);
        content += `
- ${resource}`;
      }
      suffix += content;
    }
    return `${prefix}
${suffix}`;
  }

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/GoTrueClient.js
  polyfillGlobalThis();
  var DEFAULT_OPTIONS = {
    url: GOTRUE_URL,
    storageKey: STORAGE_KEY,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    headers: DEFAULT_HEADERS3,
    flowType: "implicit",
    debug: false,
    hasCustomAuthorizationHeader: false
  };
  async function lockNoOp(name, acquireTimeout, fn) {
    return await fn();
  }
  var GLOBAL_JWKS = {};
  var GoTrueClient = class _GoTrueClient {
    /**
     * Create a new client for use in the browser.
     */
    constructor(options) {
      var _a, _b;
      this.userStorage = null;
      this.memoryStorage = null;
      this.stateChangeEmitters = /* @__PURE__ */ new Map();
      this.autoRefreshTicker = null;
      this.visibilityChangedCallback = null;
      this.refreshingDeferred = null;
      this.initializePromise = null;
      this.detectSessionInUrl = true;
      this.hasCustomAuthorizationHeader = false;
      this.suppressGetSessionWarning = false;
      this.lockAcquired = false;
      this.pendingInLock = [];
      this.broadcastChannel = null;
      this.logger = console.log;
      this.instanceID = _GoTrueClient.nextInstanceID;
      _GoTrueClient.nextInstanceID += 1;
      if (this.instanceID > 0 && isBrowser()) {
        console.warn("Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.");
      }
      const settings = Object.assign(Object.assign({}, DEFAULT_OPTIONS), options);
      this.logDebugMessages = !!settings.debug;
      if (typeof settings.debug === "function") {
        this.logger = settings.debug;
      }
      this.persistSession = settings.persistSession;
      this.storageKey = settings.storageKey;
      this.autoRefreshToken = settings.autoRefreshToken;
      this.admin = new GoTrueAdminApi({
        url: settings.url,
        headers: settings.headers,
        fetch: settings.fetch
      });
      this.url = settings.url;
      this.headers = settings.headers;
      this.fetch = resolveFetch4(settings.fetch);
      this.lock = settings.lock || lockNoOp;
      this.detectSessionInUrl = settings.detectSessionInUrl;
      this.flowType = settings.flowType;
      this.hasCustomAuthorizationHeader = settings.hasCustomAuthorizationHeader;
      if (settings.lock) {
        this.lock = settings.lock;
      } else if (isBrowser() && ((_a = globalThis === null || globalThis === void 0 ? void 0 : globalThis.navigator) === null || _a === void 0 ? void 0 : _a.locks)) {
        this.lock = navigatorLock;
      } else {
        this.lock = lockNoOp;
      }
      if (!this.jwks) {
        this.jwks = { keys: [] };
        this.jwks_cached_at = Number.MIN_SAFE_INTEGER;
      }
      this.mfa = {
        verify: this._verify.bind(this),
        enroll: this._enroll.bind(this),
        unenroll: this._unenroll.bind(this),
        challenge: this._challenge.bind(this),
        listFactors: this._listFactors.bind(this),
        challengeAndVerify: this._challengeAndVerify.bind(this),
        getAuthenticatorAssuranceLevel: this._getAuthenticatorAssuranceLevel.bind(this)
      };
      if (this.persistSession) {
        if (settings.storage) {
          this.storage = settings.storage;
        } else {
          if (supportsLocalStorage()) {
            this.storage = globalThis.localStorage;
          } else {
            this.memoryStorage = {};
            this.storage = memoryLocalStorageAdapter(this.memoryStorage);
          }
        }
        if (settings.userStorage) {
          this.userStorage = settings.userStorage;
        }
      } else {
        this.memoryStorage = {};
        this.storage = memoryLocalStorageAdapter(this.memoryStorage);
      }
      if (isBrowser() && globalThis.BroadcastChannel && this.persistSession && this.storageKey) {
        try {
          this.broadcastChannel = new globalThis.BroadcastChannel(this.storageKey);
        } catch (e) {
          console.error("Failed to create a new BroadcastChannel, multi-tab state changes will not be available", e);
        }
        (_b = this.broadcastChannel) === null || _b === void 0 ? void 0 : _b.addEventListener("message", async (event) => {
          this._debug("received broadcast notification from other tab or client", event);
          await this._notifyAllSubscribers(event.data.event, event.data.session, false);
        });
      }
      this.initialize();
    }
    /**
     * The JWKS used for verifying asymmetric JWTs
     */
    get jwks() {
      var _a, _b;
      return (_b = (_a = GLOBAL_JWKS[this.storageKey]) === null || _a === void 0 ? void 0 : _a.jwks) !== null && _b !== void 0 ? _b : { keys: [] };
    }
    set jwks(value) {
      GLOBAL_JWKS[this.storageKey] = Object.assign(Object.assign({}, GLOBAL_JWKS[this.storageKey]), { jwks: value });
    }
    get jwks_cached_at() {
      var _a, _b;
      return (_b = (_a = GLOBAL_JWKS[this.storageKey]) === null || _a === void 0 ? void 0 : _a.cachedAt) !== null && _b !== void 0 ? _b : Number.MIN_SAFE_INTEGER;
    }
    set jwks_cached_at(value) {
      GLOBAL_JWKS[this.storageKey] = Object.assign(Object.assign({}, GLOBAL_JWKS[this.storageKey]), { cachedAt: value });
    }
    _debug(...args) {
      if (this.logDebugMessages) {
        this.logger(`GoTrueClient@${this.instanceID} (${version4}) ${(/* @__PURE__ */ new Date()).toISOString()}`, ...args);
      }
      return this;
    }
    /**
     * Initializes the client session either from the url or from storage.
     * This method is automatically called when instantiating the client, but should also be called
     * manually when checking for an error from an auth redirect (oauth, magiclink, password recovery, etc).
     */
    async initialize() {
      if (this.initializePromise) {
        return await this.initializePromise;
      }
      this.initializePromise = (async () => {
        return await this._acquireLock(-1, async () => {
          return await this._initialize();
        });
      })();
      return await this.initializePromise;
    }
    /**
     * IMPORTANT:
     * 1. Never throw in this method, as it is called from the constructor
     * 2. Never return a session from this method as it would be cached over
     *    the whole lifetime of the client
     */
    async _initialize() {
      var _a;
      try {
        const params = parseParametersFromURL(window.location.href);
        let callbackUrlType = "none";
        if (this._isImplicitGrantCallback(params)) {
          callbackUrlType = "implicit";
        } else if (await this._isPKCECallback(params)) {
          callbackUrlType = "pkce";
        }
        if (isBrowser() && this.detectSessionInUrl && callbackUrlType !== "none") {
          const { data, error: error3 } = await this._getSessionFromURL(params, callbackUrlType);
          if (error3) {
            this._debug("#_initialize()", "error detecting session from URL", error3);
            if (isAuthImplicitGrantRedirectError(error3)) {
              const errorCode = (_a = error3.details) === null || _a === void 0 ? void 0 : _a.code;
              if (errorCode === "identity_already_exists" || errorCode === "identity_not_found" || errorCode === "single_identity_not_deletable") {
                return { error: error3 };
              }
            }
            await this._removeSession();
            return { error: error3 };
          }
          const { session, redirectType } = data;
          this._debug("#_initialize()", "detected session in URL", session, "redirect type", redirectType);
          await this._saveSession(session);
          setTimeout(async () => {
            if (redirectType === "recovery") {
              await this._notifyAllSubscribers("PASSWORD_RECOVERY", session);
            } else {
              await this._notifyAllSubscribers("SIGNED_IN", session);
            }
          }, 0);
          return { error: null };
        }
        await this._recoverAndRefresh();
        return { error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { error: error3 };
        }
        return {
          error: new AuthUnknownError("Unexpected error during initialization", error3)
        };
      } finally {
        await this._handleVisibilityChange();
        this._debug("#_initialize()", "end");
      }
    }
    /**
     * Creates a new anonymous user.
     *
     * @returns A session where the is_anonymous claim in the access token JWT set to true
     */
    async signInAnonymously(credentials2) {
      var _a, _b, _c;
      try {
        const res = await _request(this.fetch, "POST", `${this.url}/signup`, {
          headers: this.headers,
          body: {
            data: (_b = (_a = credentials2 === null || credentials2 === void 0 ? void 0 : credentials2.options) === null || _a === void 0 ? void 0 : _a.data) !== null && _b !== void 0 ? _b : {},
            gotrue_meta_security: { captcha_token: (_c = credentials2 === null || credentials2 === void 0 ? void 0 : credentials2.options) === null || _c === void 0 ? void 0 : _c.captchaToken }
          },
          xform: _sessionResponse
        });
        const { data, error: error3 } = res;
        if (error3 || !data) {
          return { data: { user: null, session: null }, error: error3 };
        }
        const session = data.session;
        const user = data.user;
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", session);
        }
        return { data: { user, session }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Creates a new user.
     *
     * Be aware that if a user account exists in the system you may get back an
     * error message that attempts to hide this information from the user.
     * This method has support for PKCE via email signups. The PKCE flow cannot be used when autoconfirm is enabled.
     *
     * @returns A logged-in session if the server has "autoconfirm" ON
     * @returns A user if the server has "autoconfirm" OFF
     */
    async signUp(credentials2) {
      var _a, _b, _c;
      try {
        let res;
        if ("email" in credentials2) {
          const { email, password, options } = credentials2;
          let codeChallenge = null;
          let codeChallengeMethod = null;
          if (this.flowType === "pkce") {
            ;
            [codeChallenge, codeChallengeMethod] = await getCodeChallengeAndMethod(this.storage, this.storageKey);
          }
          res = await _request(this.fetch, "POST", `${this.url}/signup`, {
            headers: this.headers,
            redirectTo: options === null || options === void 0 ? void 0 : options.emailRedirectTo,
            body: {
              email,
              password,
              data: (_a = options === null || options === void 0 ? void 0 : options.data) !== null && _a !== void 0 ? _a : {},
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken },
              code_challenge: codeChallenge,
              code_challenge_method: codeChallengeMethod
            },
            xform: _sessionResponse
          });
        } else if ("phone" in credentials2) {
          const { phone, password, options } = credentials2;
          res = await _request(this.fetch, "POST", `${this.url}/signup`, {
            headers: this.headers,
            body: {
              phone,
              password,
              data: (_b = options === null || options === void 0 ? void 0 : options.data) !== null && _b !== void 0 ? _b : {},
              channel: (_c = options === null || options === void 0 ? void 0 : options.channel) !== null && _c !== void 0 ? _c : "sms",
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken }
            },
            xform: _sessionResponse
          });
        } else {
          throw new AuthInvalidCredentialsError("You must provide either an email or phone number and a password");
        }
        const { data, error: error3 } = res;
        if (error3 || !data) {
          return { data: { user: null, session: null }, error: error3 };
        }
        const session = data.session;
        const user = data.user;
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", session);
        }
        return { data: { user, session }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Log in an existing user with an email and password or phone and password.
     *
     * Be aware that you may get back an error message that will not distinguish
     * between the cases where the account does not exist or that the
     * email/phone and password combination is wrong or that the account can only
     * be accessed via social login.
     */
    async signInWithPassword(credentials2) {
      try {
        let res;
        if ("email" in credentials2) {
          const { email, password, options } = credentials2;
          res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=password`, {
            headers: this.headers,
            body: {
              email,
              password,
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken }
            },
            xform: _sessionResponsePassword
          });
        } else if ("phone" in credentials2) {
          const { phone, password, options } = credentials2;
          res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=password`, {
            headers: this.headers,
            body: {
              phone,
              password,
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken }
            },
            xform: _sessionResponsePassword
          });
        } else {
          throw new AuthInvalidCredentialsError("You must provide either an email or phone number and a password");
        }
        const { data, error: error3 } = res;
        if (error3) {
          return { data: { user: null, session: null }, error: error3 };
        } else if (!data || !data.session || !data.user) {
          return { data: { user: null, session: null }, error: new AuthInvalidTokenResponseError() };
        }
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", data.session);
        }
        return {
          data: Object.assign({ user: data.user, session: data.session }, data.weak_password ? { weakPassword: data.weak_password } : null),
          error: error3
        };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Log in an existing user via a third-party provider.
     * This method supports the PKCE flow.
     */
    async signInWithOAuth(credentials2) {
      var _a, _b, _c, _d;
      return await this._handleProviderSignIn(credentials2.provider, {
        redirectTo: (_a = credentials2.options) === null || _a === void 0 ? void 0 : _a.redirectTo,
        scopes: (_b = credentials2.options) === null || _b === void 0 ? void 0 : _b.scopes,
        queryParams: (_c = credentials2.options) === null || _c === void 0 ? void 0 : _c.queryParams,
        skipBrowserRedirect: (_d = credentials2.options) === null || _d === void 0 ? void 0 : _d.skipBrowserRedirect
      });
    }
    /**
     * Log in an existing user by exchanging an Auth Code issued during the PKCE flow.
     */
    async exchangeCodeForSession(authCode) {
      await this.initializePromise;
      return this._acquireLock(-1, async () => {
        return this._exchangeCodeForSession(authCode);
      });
    }
    /**
     * Signs in a user by verifying a message signed by the user's private key.
     * Supports Ethereum (via Sign-In-With-Ethereum) & Solana (Sign-In-With-Solana) standards,
     * both of which derive from the EIP-4361 standard
     * With slight variation on Solana's side.
     * @reference https://eips.ethereum.org/EIPS/eip-4361
     */
    async signInWithWeb3(credentials2) {
      const { chain } = credentials2;
      switch (chain) {
        case "ethereum":
          return await this.signInWithEthereum(credentials2);
        case "solana":
          return await this.signInWithSolana(credentials2);
        default:
          throw new Error(`@supabase/auth-js: Unsupported chain "${chain}"`);
      }
    }
    async signInWithEthereum(credentials2) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
      let message;
      let signature;
      if ("message" in credentials2) {
        message = credentials2.message;
        signature = credentials2.signature;
      } else {
        const { chain, wallet, statement, options } = credentials2;
        let resolvedWallet;
        if (!isBrowser()) {
          if (typeof wallet !== "object" || !(options === null || options === void 0 ? void 0 : options.url)) {
            throw new Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");
          }
          resolvedWallet = wallet;
        } else if (typeof wallet === "object") {
          resolvedWallet = wallet;
        } else {
          const windowAny = window;
          if ("ethereum" in windowAny && typeof windowAny.ethereum === "object" && "request" in windowAny.ethereum && typeof windowAny.ethereum.request === "function") {
            resolvedWallet = windowAny.ethereum;
          } else {
            throw new Error(`@supabase/auth-js: No compatible Ethereum wallet interface on the window object (window.ethereum) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'ethereum', wallet: resolvedUserWallet }) instead.`);
          }
        }
        const url = new URL((_a = options === null || options === void 0 ? void 0 : options.url) !== null && _a !== void 0 ? _a : window.location.href);
        const accounts = await resolvedWallet.request({
          method: "eth_requestAccounts"
        }).then((accs) => accs).catch(() => {
          throw new Error(`@supabase/auth-js: Wallet method eth_requestAccounts is missing or invalid`);
        });
        if (!accounts || accounts.length === 0) {
          throw new Error(`@supabase/auth-js: No accounts available. Please ensure the wallet is connected.`);
        }
        const address = getAddress(accounts[0]);
        let chainId = (_b = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _b === void 0 ? void 0 : _b.chainId;
        if (!chainId) {
          const chainIdHex = await resolvedWallet.request({
            method: "eth_chainId"
          });
          chainId = fromHex(chainIdHex);
        }
        const siweMessage = {
          domain: url.host,
          address,
          statement,
          uri: url.href,
          version: "1",
          chainId,
          nonce: (_c = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _c === void 0 ? void 0 : _c.nonce,
          issuedAt: (_e = (_d = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _d === void 0 ? void 0 : _d.issuedAt) !== null && _e !== void 0 ? _e : /* @__PURE__ */ new Date(),
          expirationTime: (_f = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _f === void 0 ? void 0 : _f.expirationTime,
          notBefore: (_g = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _g === void 0 ? void 0 : _g.notBefore,
          requestId: (_h = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _h === void 0 ? void 0 : _h.requestId,
          resources: (_j = options === null || options === void 0 ? void 0 : options.signInWithEthereum) === null || _j === void 0 ? void 0 : _j.resources
        };
        message = createSiweMessage(siweMessage);
        signature = await resolvedWallet.request({
          method: "personal_sign",
          params: [toHex(message), address]
        });
      }
      try {
        const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/token?grant_type=web3`, {
          headers: this.headers,
          body: Object.assign({
            chain: "ethereum",
            message,
            signature
          }, ((_k = credentials2.options) === null || _k === void 0 ? void 0 : _k.captchaToken) ? { gotrue_meta_security: { captcha_token: (_l = credentials2.options) === null || _l === void 0 ? void 0 : _l.captchaToken } } : null),
          xform: _sessionResponse
        });
        if (error3) {
          throw error3;
        }
        if (!data || !data.session || !data.user) {
          return {
            data: { user: null, session: null },
            error: new AuthInvalidTokenResponseError()
          };
        }
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", data.session);
        }
        return { data: Object.assign({}, data), error: error3 };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    async signInWithSolana(credentials2) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
      let message;
      let signature;
      if ("message" in credentials2) {
        message = credentials2.message;
        signature = credentials2.signature;
      } else {
        const { chain, wallet, statement, options } = credentials2;
        let resolvedWallet;
        if (!isBrowser()) {
          if (typeof wallet !== "object" || !(options === null || options === void 0 ? void 0 : options.url)) {
            throw new Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");
          }
          resolvedWallet = wallet;
        } else if (typeof wallet === "object") {
          resolvedWallet = wallet;
        } else {
          const windowAny = window;
          if ("solana" in windowAny && typeof windowAny.solana === "object" && ("signIn" in windowAny.solana && typeof windowAny.solana.signIn === "function" || "signMessage" in windowAny.solana && typeof windowAny.solana.signMessage === "function")) {
            resolvedWallet = windowAny.solana;
          } else {
            throw new Error(`@supabase/auth-js: No compatible Solana wallet interface on the window object (window.solana) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'solana', wallet: resolvedUserWallet }) instead.`);
          }
        }
        const url = new URL((_a = options === null || options === void 0 ? void 0 : options.url) !== null && _a !== void 0 ? _a : window.location.href);
        if ("signIn" in resolvedWallet && resolvedWallet.signIn) {
          const output = await resolvedWallet.signIn(Object.assign(Object.assign(Object.assign({ issuedAt: (/* @__PURE__ */ new Date()).toISOString() }, options === null || options === void 0 ? void 0 : options.signInWithSolana), {
            // non-overridable properties
            version: "1",
            domain: url.host,
            uri: url.href
          }), statement ? { statement } : null));
          let outputToProcess;
          if (Array.isArray(output) && output[0] && typeof output[0] === "object") {
            outputToProcess = output[0];
          } else if (output && typeof output === "object" && "signedMessage" in output && "signature" in output) {
            outputToProcess = output;
          } else {
            throw new Error("@supabase/auth-js: Wallet method signIn() returned unrecognized value");
          }
          if ("signedMessage" in outputToProcess && "signature" in outputToProcess && (typeof outputToProcess.signedMessage === "string" || outputToProcess.signedMessage instanceof Uint8Array) && outputToProcess.signature instanceof Uint8Array) {
            message = typeof outputToProcess.signedMessage === "string" ? outputToProcess.signedMessage : new TextDecoder().decode(outputToProcess.signedMessage);
            signature = outputToProcess.signature;
          } else {
            throw new Error("@supabase/auth-js: Wallet method signIn() API returned object without signedMessage and signature fields");
          }
        } else {
          if (!("signMessage" in resolvedWallet) || typeof resolvedWallet.signMessage !== "function" || !("publicKey" in resolvedWallet) || typeof resolvedWallet !== "object" || !resolvedWallet.publicKey || !("toBase58" in resolvedWallet.publicKey) || typeof resolvedWallet.publicKey.toBase58 !== "function") {
            throw new Error("@supabase/auth-js: Wallet does not have a compatible signMessage() and publicKey.toBase58() API");
          }
          message = [
            `${url.host} wants you to sign in with your Solana account:`,
            resolvedWallet.publicKey.toBase58(),
            ...statement ? ["", statement, ""] : [""],
            "Version: 1",
            `URI: ${url.href}`,
            `Issued At: ${(_c = (_b = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _b === void 0 ? void 0 : _b.issuedAt) !== null && _c !== void 0 ? _c : (/* @__PURE__ */ new Date()).toISOString()}`,
            ...((_d = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _d === void 0 ? void 0 : _d.notBefore) ? [`Not Before: ${options.signInWithSolana.notBefore}`] : [],
            ...((_e = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _e === void 0 ? void 0 : _e.expirationTime) ? [`Expiration Time: ${options.signInWithSolana.expirationTime}`] : [],
            ...((_f = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _f === void 0 ? void 0 : _f.chainId) ? [`Chain ID: ${options.signInWithSolana.chainId}`] : [],
            ...((_g = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _g === void 0 ? void 0 : _g.nonce) ? [`Nonce: ${options.signInWithSolana.nonce}`] : [],
            ...((_h = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _h === void 0 ? void 0 : _h.requestId) ? [`Request ID: ${options.signInWithSolana.requestId}`] : [],
            ...((_k = (_j = options === null || options === void 0 ? void 0 : options.signInWithSolana) === null || _j === void 0 ? void 0 : _j.resources) === null || _k === void 0 ? void 0 : _k.length) ? [
              "Resources",
              ...options.signInWithSolana.resources.map((resource) => `- ${resource}`)
            ] : []
          ].join("\n");
          const maybeSignature = await resolvedWallet.signMessage(new TextEncoder().encode(message), "utf8");
          if (!maybeSignature || !(maybeSignature instanceof Uint8Array)) {
            throw new Error("@supabase/auth-js: Wallet signMessage() API returned an recognized value");
          }
          signature = maybeSignature;
        }
      }
      try {
        const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/token?grant_type=web3`, {
          headers: this.headers,
          body: Object.assign({ chain: "solana", message, signature: bytesToBase64URL(signature) }, ((_l = credentials2.options) === null || _l === void 0 ? void 0 : _l.captchaToken) ? { gotrue_meta_security: { captcha_token: (_m = credentials2.options) === null || _m === void 0 ? void 0 : _m.captchaToken } } : null),
          xform: _sessionResponse
        });
        if (error3) {
          throw error3;
        }
        if (!data || !data.session || !data.user) {
          return {
            data: { user: null, session: null },
            error: new AuthInvalidTokenResponseError()
          };
        }
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", data.session);
        }
        return { data: Object.assign({}, data), error: error3 };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    async _exchangeCodeForSession(authCode) {
      const storageItem = await getItemAsync(this.storage, `${this.storageKey}-code-verifier`);
      const [codeVerifier, redirectType] = (storageItem !== null && storageItem !== void 0 ? storageItem : "").split("/");
      try {
        const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/token?grant_type=pkce`, {
          headers: this.headers,
          body: {
            auth_code: authCode,
            code_verifier: codeVerifier
          },
          xform: _sessionResponse
        });
        await removeItemAsync(this.storage, `${this.storageKey}-code-verifier`);
        if (error3) {
          throw error3;
        }
        if (!data || !data.session || !data.user) {
          return {
            data: { user: null, session: null, redirectType: null },
            error: new AuthInvalidTokenResponseError()
          };
        }
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", data.session);
        }
        return { data: Object.assign(Object.assign({}, data), { redirectType: redirectType !== null && redirectType !== void 0 ? redirectType : null }), error: error3 };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null, redirectType: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Allows signing in with an OIDC ID token. The authentication provider used
     * should be enabled and configured.
     */
    async signInWithIdToken(credentials2) {
      try {
        const { options, provider, token, access_token, nonce } = credentials2;
        const res = await _request(this.fetch, "POST", `${this.url}/token?grant_type=id_token`, {
          headers: this.headers,
          body: {
            provider,
            id_token: token,
            access_token,
            nonce,
            gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken }
          },
          xform: _sessionResponse
        });
        const { data, error: error3 } = res;
        if (error3) {
          return { data: { user: null, session: null }, error: error3 };
        } else if (!data || !data.session || !data.user) {
          return {
            data: { user: null, session: null },
            error: new AuthInvalidTokenResponseError()
          };
        }
        if (data.session) {
          await this._saveSession(data.session);
          await this._notifyAllSubscribers("SIGNED_IN", data.session);
        }
        return { data, error: error3 };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Log in a user using magiclink or a one-time password (OTP).
     *
     * If the `{{ .ConfirmationURL }}` variable is specified in the email template, a magiclink will be sent.
     * If the `{{ .Token }}` variable is specified in the email template, an OTP will be sent.
     * If you're using phone sign-ins, only an OTP will be sent. You won't be able to send a magiclink for phone sign-ins.
     *
     * Be aware that you may get back an error message that will not distinguish
     * between the cases where the account does not exist or, that the account
     * can only be accessed via social login.
     *
     * Do note that you will need to configure a Whatsapp sender on Twilio
     * if you are using phone sign in with the 'whatsapp' channel. The whatsapp
     * channel is not supported on other providers
     * at this time.
     * This method supports PKCE when an email is passed.
     */
    async signInWithOtp(credentials2) {
      var _a, _b, _c, _d, _e;
      try {
        if ("email" in credentials2) {
          const { email, options } = credentials2;
          let codeChallenge = null;
          let codeChallengeMethod = null;
          if (this.flowType === "pkce") {
            ;
            [codeChallenge, codeChallengeMethod] = await getCodeChallengeAndMethod(this.storage, this.storageKey);
          }
          const { error: error3 } = await _request(this.fetch, "POST", `${this.url}/otp`, {
            headers: this.headers,
            body: {
              email,
              data: (_a = options === null || options === void 0 ? void 0 : options.data) !== null && _a !== void 0 ? _a : {},
              create_user: (_b = options === null || options === void 0 ? void 0 : options.shouldCreateUser) !== null && _b !== void 0 ? _b : true,
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken },
              code_challenge: codeChallenge,
              code_challenge_method: codeChallengeMethod
            },
            redirectTo: options === null || options === void 0 ? void 0 : options.emailRedirectTo
          });
          return { data: { user: null, session: null }, error: error3 };
        }
        if ("phone" in credentials2) {
          const { phone, options } = credentials2;
          const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/otp`, {
            headers: this.headers,
            body: {
              phone,
              data: (_c = options === null || options === void 0 ? void 0 : options.data) !== null && _c !== void 0 ? _c : {},
              create_user: (_d = options === null || options === void 0 ? void 0 : options.shouldCreateUser) !== null && _d !== void 0 ? _d : true,
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken },
              channel: (_e = options === null || options === void 0 ? void 0 : options.channel) !== null && _e !== void 0 ? _e : "sms"
            }
          });
          return { data: { user: null, session: null, messageId: data === null || data === void 0 ? void 0 : data.message_id }, error: error3 };
        }
        throw new AuthInvalidCredentialsError("You must provide either an email or phone number.");
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Log in a user given a User supplied OTP or TokenHash received through mobile or email.
     */
    async verifyOtp(params) {
      var _a, _b;
      try {
        let redirectTo = void 0;
        let captchaToken = void 0;
        if ("options" in params) {
          redirectTo = (_a = params.options) === null || _a === void 0 ? void 0 : _a.redirectTo;
          captchaToken = (_b = params.options) === null || _b === void 0 ? void 0 : _b.captchaToken;
        }
        const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/verify`, {
          headers: this.headers,
          body: Object.assign(Object.assign({}, params), { gotrue_meta_security: { captcha_token: captchaToken } }),
          redirectTo,
          xform: _sessionResponse
        });
        if (error3) {
          throw error3;
        }
        if (!data) {
          throw new Error("An error occurred on token verification.");
        }
        const session = data.session;
        const user = data.user;
        if (session === null || session === void 0 ? void 0 : session.access_token) {
          await this._saveSession(session);
          await this._notifyAllSubscribers(params.type == "recovery" ? "PASSWORD_RECOVERY" : "SIGNED_IN", session);
        }
        return { data: { user, session }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Attempts a single-sign on using an enterprise Identity Provider. A
     * successful SSO attempt will redirect the current page to the identity
     * provider authorization page. The redirect URL is implementation and SSO
     * protocol specific.
     *
     * You can use it by providing a SSO domain. Typically you can extract this
     * domain by asking users for their email address. If this domain is
     * registered on the Auth instance the redirect will use that organization's
     * currently active SSO Identity Provider for the login.
     *
     * If you have built an organization-specific login page, you can use the
     * organization's SSO Identity Provider UUID directly instead.
     */
    async signInWithSSO(params) {
      var _a, _b, _c;
      try {
        let codeChallenge = null;
        let codeChallengeMethod = null;
        if (this.flowType === "pkce") {
          ;
          [codeChallenge, codeChallengeMethod] = await getCodeChallengeAndMethod(this.storage, this.storageKey);
        }
        return await _request(this.fetch, "POST", `${this.url}/sso`, {
          body: Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, "providerId" in params ? { provider_id: params.providerId } : null), "domain" in params ? { domain: params.domain } : null), { redirect_to: (_b = (_a = params.options) === null || _a === void 0 ? void 0 : _a.redirectTo) !== null && _b !== void 0 ? _b : void 0 }), ((_c = params === null || params === void 0 ? void 0 : params.options) === null || _c === void 0 ? void 0 : _c.captchaToken) ? { gotrue_meta_security: { captcha_token: params.options.captchaToken } } : null), { skip_http_redirect: true, code_challenge: codeChallenge, code_challenge_method: codeChallengeMethod }),
          headers: this.headers,
          xform: _ssoResponse
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Sends a reauthentication OTP to the user's email or phone number.
     * Requires the user to be signed-in.
     */
    async reauthenticate() {
      await this.initializePromise;
      return await this._acquireLock(-1, async () => {
        return await this._reauthenticate();
      });
    }
    async _reauthenticate() {
      try {
        return await this._useSession(async (result) => {
          const { data: { session }, error: sessionError } = result;
          if (sessionError)
            throw sessionError;
          if (!session)
            throw new AuthSessionMissingError();
          const { error: error3 } = await _request(this.fetch, "GET", `${this.url}/reauthenticate`, {
            headers: this.headers,
            jwt: session.access_token
          });
          return { data: { user: null, session: null }, error: error3 };
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Resends an existing signup confirmation email, email change email, SMS OTP or phone change OTP.
     */
    async resend(credentials2) {
      try {
        const endpoint = `${this.url}/resend`;
        if ("email" in credentials2) {
          const { email, type, options } = credentials2;
          const { error: error3 } = await _request(this.fetch, "POST", endpoint, {
            headers: this.headers,
            body: {
              email,
              type,
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken }
            },
            redirectTo: options === null || options === void 0 ? void 0 : options.emailRedirectTo
          });
          return { data: { user: null, session: null }, error: error3 };
        } else if ("phone" in credentials2) {
          const { phone, type, options } = credentials2;
          const { data, error: error3 } = await _request(this.fetch, "POST", endpoint, {
            headers: this.headers,
            body: {
              phone,
              type,
              gotrue_meta_security: { captcha_token: options === null || options === void 0 ? void 0 : options.captchaToken }
            }
          });
          return { data: { user: null, session: null, messageId: data === null || data === void 0 ? void 0 : data.message_id }, error: error3 };
        }
        throw new AuthInvalidCredentialsError("You must provide either an email or phone number and a type");
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Returns the session, refreshing it if necessary.
     *
     * The session returned can be null if the session is not detected which can happen in the event a user is not signed-in or has logged out.
     *
     * **IMPORTANT:** This method loads values directly from the storage attached
     * to the client. If that storage is based on request cookies for example,
     * the values in it may not be authentic and therefore it's strongly advised
     * against using this method and its results in such circumstances. A warning
     * will be emitted if this is detected. Use {@link #getUser()} instead.
     */
    async getSession() {
      await this.initializePromise;
      const result = await this._acquireLock(-1, async () => {
        return this._useSession(async (result2) => {
          return result2;
        });
      });
      return result;
    }
    /**
     * Acquires a global lock based on the storage key.
     */
    async _acquireLock(acquireTimeout, fn) {
      this._debug("#_acquireLock", "begin", acquireTimeout);
      try {
        if (this.lockAcquired) {
          const last = this.pendingInLock.length ? this.pendingInLock[this.pendingInLock.length - 1] : Promise.resolve();
          const result = (async () => {
            await last;
            return await fn();
          })();
          this.pendingInLock.push((async () => {
            try {
              await result;
            } catch (e) {
            }
          })());
          return result;
        }
        return await this.lock(`lock:${this.storageKey}`, acquireTimeout, async () => {
          this._debug("#_acquireLock", "lock acquired for storage key", this.storageKey);
          try {
            this.lockAcquired = true;
            const result = fn();
            this.pendingInLock.push((async () => {
              try {
                await result;
              } catch (e) {
              }
            })());
            await result;
            while (this.pendingInLock.length) {
              const waitOn = [...this.pendingInLock];
              await Promise.all(waitOn);
              this.pendingInLock.splice(0, waitOn.length);
            }
            return await result;
          } finally {
            this._debug("#_acquireLock", "lock released for storage key", this.storageKey);
            this.lockAcquired = false;
          }
        });
      } finally {
        this._debug("#_acquireLock", "end");
      }
    }
    /**
     * Use instead of {@link #getSession} inside the library. It is
     * semantically usually what you want, as getting a session involves some
     * processing afterwards that requires only one client operating on the
     * session at once across multiple tabs or processes.
     */
    async _useSession(fn) {
      this._debug("#_useSession", "begin");
      try {
        const result = await this.__loadSession();
        return await fn(result);
      } finally {
        this._debug("#_useSession", "end");
      }
    }
    /**
     * NEVER USE DIRECTLY!
     *
     * Always use {@link #_useSession}.
     */
    async __loadSession() {
      this._debug("#__loadSession()", "begin");
      if (!this.lockAcquired) {
        this._debug("#__loadSession()", "used outside of an acquired lock!", new Error().stack);
      }
      try {
        let currentSession = null;
        const maybeSession = await getItemAsync(this.storage, this.storageKey);
        this._debug("#getSession()", "session from storage", maybeSession);
        if (maybeSession !== null) {
          if (this._isValidSession(maybeSession)) {
            currentSession = maybeSession;
          } else {
            this._debug("#getSession()", "session from storage is not valid");
            await this._removeSession();
          }
        }
        if (!currentSession) {
          return { data: { session: null }, error: null };
        }
        const hasExpired = currentSession.expires_at ? currentSession.expires_at * 1e3 - Date.now() < EXPIRY_MARGIN_MS : false;
        this._debug("#__loadSession()", `session has${hasExpired ? "" : " not"} expired`, "expires_at", currentSession.expires_at);
        if (!hasExpired) {
          if (this.userStorage) {
            const maybeUser = await getItemAsync(this.userStorage, this.storageKey + "-user");
            if (maybeUser === null || maybeUser === void 0 ? void 0 : maybeUser.user) {
              currentSession.user = maybeUser.user;
            } else {
              currentSession.user = userNotAvailableProxy();
            }
          }
          if (this.storage.isServer && currentSession.user) {
            let suppressWarning = this.suppressGetSessionWarning;
            const proxySession = new Proxy(currentSession, {
              get: (target2, prop, receiver) => {
                if (!suppressWarning && prop === "user") {
                  console.warn("Using the user object as returned from supabase.auth.getSession() or from some supabase.auth.onAuthStateChange() events could be insecure! This value comes directly from the storage medium (usually cookies on the server) and may not be authentic. Use supabase.auth.getUser() instead which authenticates the data by contacting the Supabase Auth server.");
                  suppressWarning = true;
                  this.suppressGetSessionWarning = true;
                }
                return Reflect.get(target2, prop, receiver);
              }
            });
            currentSession = proxySession;
          }
          return { data: { session: currentSession }, error: null };
        }
        const { session, error: error3 } = await this._callRefreshToken(currentSession.refresh_token);
        if (error3) {
          return { data: { session: null }, error: error3 };
        }
        return { data: { session }, error: null };
      } finally {
        this._debug("#__loadSession()", "end");
      }
    }
    /**
     * Gets the current user details if there is an existing session. This method
     * performs a network request to the Supabase Auth server, so the returned
     * value is authentic and can be used to base authorization rules on.
     *
     * @param jwt Takes in an optional access token JWT. If no JWT is provided, the JWT from the current session is used.
     */
    async getUser(jwt) {
      if (jwt) {
        return await this._getUser(jwt);
      }
      await this.initializePromise;
      const result = await this._acquireLock(-1, async () => {
        return await this._getUser();
      });
      return result;
    }
    async _getUser(jwt) {
      try {
        if (jwt) {
          return await _request(this.fetch, "GET", `${this.url}/user`, {
            headers: this.headers,
            jwt,
            xform: _userResponse
          });
        }
        return await this._useSession(async (result) => {
          var _a, _b, _c;
          const { data, error: error3 } = result;
          if (error3) {
            throw error3;
          }
          if (!((_a = data.session) === null || _a === void 0 ? void 0 : _a.access_token) && !this.hasCustomAuthorizationHeader) {
            return { data: { user: null }, error: new AuthSessionMissingError() };
          }
          return await _request(this.fetch, "GET", `${this.url}/user`, {
            headers: this.headers,
            jwt: (_c = (_b = data.session) === null || _b === void 0 ? void 0 : _b.access_token) !== null && _c !== void 0 ? _c : void 0,
            xform: _userResponse
          });
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          if (isAuthSessionMissingError(error3)) {
            await this._removeSession();
            await removeItemAsync(this.storage, `${this.storageKey}-code-verifier`);
          }
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Updates user data for a logged in user.
     */
    async updateUser(attributes, options = {}) {
      await this.initializePromise;
      return await this._acquireLock(-1, async () => {
        return await this._updateUser(attributes, options);
      });
    }
    async _updateUser(attributes, options = {}) {
      try {
        return await this._useSession(async (result) => {
          const { data: sessionData, error: sessionError } = result;
          if (sessionError) {
            throw sessionError;
          }
          if (!sessionData.session) {
            throw new AuthSessionMissingError();
          }
          const session = sessionData.session;
          let codeChallenge = null;
          let codeChallengeMethod = null;
          if (this.flowType === "pkce" && attributes.email != null) {
            ;
            [codeChallenge, codeChallengeMethod] = await getCodeChallengeAndMethod(this.storage, this.storageKey);
          }
          const { data, error: userError } = await _request(this.fetch, "PUT", `${this.url}/user`, {
            headers: this.headers,
            redirectTo: options === null || options === void 0 ? void 0 : options.emailRedirectTo,
            body: Object.assign(Object.assign({}, attributes), { code_challenge: codeChallenge, code_challenge_method: codeChallengeMethod }),
            jwt: session.access_token,
            xform: _userResponse
          });
          if (userError)
            throw userError;
          session.user = data.user;
          await this._saveSession(session);
          await this._notifyAllSubscribers("USER_UPDATED", session);
          return { data: { user: session.user }, error: null };
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Sets the session data from the current session. If the current session is expired, setSession will take care of refreshing it to obtain a new session.
     * If the refresh token or access token in the current session is invalid, an error will be thrown.
     * @param currentSession The current session that minimally contains an access token and refresh token.
     */
    async setSession(currentSession) {
      await this.initializePromise;
      return await this._acquireLock(-1, async () => {
        return await this._setSession(currentSession);
      });
    }
    async _setSession(currentSession) {
      try {
        if (!currentSession.access_token || !currentSession.refresh_token) {
          throw new AuthSessionMissingError();
        }
        const timeNow = Date.now() / 1e3;
        let expiresAt2 = timeNow;
        let hasExpired = true;
        let session = null;
        const { payload } = decodeJWT(currentSession.access_token);
        if (payload.exp) {
          expiresAt2 = payload.exp;
          hasExpired = expiresAt2 <= timeNow;
        }
        if (hasExpired) {
          const { session: refreshedSession, error: error3 } = await this._callRefreshToken(currentSession.refresh_token);
          if (error3) {
            return { data: { user: null, session: null }, error: error3 };
          }
          if (!refreshedSession) {
            return { data: { user: null, session: null }, error: null };
          }
          session = refreshedSession;
        } else {
          const { data, error: error3 } = await this._getUser(currentSession.access_token);
          if (error3) {
            throw error3;
          }
          session = {
            access_token: currentSession.access_token,
            refresh_token: currentSession.refresh_token,
            user: data.user,
            token_type: "bearer",
            expires_in: expiresAt2 - timeNow,
            expires_at: expiresAt2
          };
          await this._saveSession(session);
          await this._notifyAllSubscribers("SIGNED_IN", session);
        }
        return { data: { user: session.user, session }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { session: null, user: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Returns a new session, regardless of expiry status.
     * Takes in an optional current session. If not passed in, then refreshSession() will attempt to retrieve it from getSession().
     * If the current session's refresh token is invalid, an error will be thrown.
     * @param currentSession The current session. If passed in, it must contain a refresh token.
     */
    async refreshSession(currentSession) {
      await this.initializePromise;
      return await this._acquireLock(-1, async () => {
        return await this._refreshSession(currentSession);
      });
    }
    async _refreshSession(currentSession) {
      try {
        return await this._useSession(async (result) => {
          var _a;
          if (!currentSession) {
            const { data, error: error4 } = result;
            if (error4) {
              throw error4;
            }
            currentSession = (_a = data.session) !== null && _a !== void 0 ? _a : void 0;
          }
          if (!(currentSession === null || currentSession === void 0 ? void 0 : currentSession.refresh_token)) {
            throw new AuthSessionMissingError();
          }
          const { session, error: error3 } = await this._callRefreshToken(currentSession.refresh_token);
          if (error3) {
            return { data: { user: null, session: null }, error: error3 };
          }
          if (!session) {
            return { data: { user: null, session: null }, error: null };
          }
          return { data: { user: session.user, session }, error: null };
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { user: null, session: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Gets the session data from a URL string
     */
    async _getSessionFromURL(params, callbackUrlType) {
      try {
        if (!isBrowser())
          throw new AuthImplicitGrantRedirectError("No browser detected.");
        if (params.error || params.error_description || params.error_code) {
          throw new AuthImplicitGrantRedirectError(params.error_description || "Error in URL with unspecified error_description", {
            error: params.error || "unspecified_error",
            code: params.error_code || "unspecified_code"
          });
        }
        switch (callbackUrlType) {
          case "implicit":
            if (this.flowType === "pkce") {
              throw new AuthPKCEGrantCodeExchangeError("Not a valid PKCE flow url.");
            }
            break;
          case "pkce":
            if (this.flowType === "implicit") {
              throw new AuthImplicitGrantRedirectError("Not a valid implicit grant flow url.");
            }
            break;
          default:
        }
        if (callbackUrlType === "pkce") {
          this._debug("#_initialize()", "begin", "is PKCE flow", true);
          if (!params.code)
            throw new AuthPKCEGrantCodeExchangeError("No code detected.");
          const { data: data2, error: error4 } = await this._exchangeCodeForSession(params.code);
          if (error4)
            throw error4;
          const url = new URL(window.location.href);
          url.searchParams.delete("code");
          window.history.replaceState(window.history.state, "", url.toString());
          return { data: { session: data2.session, redirectType: null }, error: null };
        }
        const { provider_token, provider_refresh_token, access_token, refresh_token, expires_in, expires_at, token_type } = params;
        if (!access_token || !expires_in || !refresh_token || !token_type) {
          throw new AuthImplicitGrantRedirectError("No session defined in URL");
        }
        const timeNow = Math.round(Date.now() / 1e3);
        const expiresIn = parseInt(expires_in);
        let expiresAt2 = timeNow + expiresIn;
        if (expires_at) {
          expiresAt2 = parseInt(expires_at);
        }
        const actuallyExpiresIn = expiresAt2 - timeNow;
        if (actuallyExpiresIn * 1e3 <= AUTO_REFRESH_TICK_DURATION_MS) {
          console.warn(`@supabase/gotrue-js: Session as retrieved from URL expires in ${actuallyExpiresIn}s, should have been closer to ${expiresIn}s`);
        }
        const issuedAt = expiresAt2 - expiresIn;
        if (timeNow - issuedAt >= 120) {
          console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued over 120s ago, URL could be stale", issuedAt, expiresAt2, timeNow);
        } else if (timeNow - issuedAt < 0) {
          console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued in the future? Check the device clock for skew", issuedAt, expiresAt2, timeNow);
        }
        const { data, error: error3 } = await this._getUser(access_token);
        if (error3)
          throw error3;
        const session = {
          provider_token,
          provider_refresh_token,
          access_token,
          expires_in: expiresIn,
          expires_at: expiresAt2,
          refresh_token,
          token_type,
          user: data.user
        };
        window.location.hash = "";
        this._debug("#_getSessionFromURL()", "clearing window.location.hash");
        return { data: { session, redirectType: params.type }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { session: null, redirectType: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Checks if the current URL contains parameters given by an implicit oauth grant flow (https://www.rfc-editor.org/rfc/rfc6749.html#section-4.2)
     */
    _isImplicitGrantCallback(params) {
      return Boolean(params.access_token || params.error_description);
    }
    /**
     * Checks if the current URL and backing storage contain parameters given by a PKCE flow
     */
    async _isPKCECallback(params) {
      const currentStorageContent = await getItemAsync(this.storage, `${this.storageKey}-code-verifier`);
      return !!(params.code && currentStorageContent);
    }
    /**
     * Inside a browser context, `signOut()` will remove the logged in user from the browser session and log them out - removing all items from localstorage and then trigger a `"SIGNED_OUT"` event.
     *
     * For server-side management, you can revoke all refresh tokens for a user by passing a user's JWT through to `auth.api.signOut(JWT: string)`.
     * There is no way to revoke a user's access token jwt until it expires. It is recommended to set a shorter expiry on the jwt for this reason.
     *
     * If using `others` scope, no `SIGNED_OUT` event is fired!
     */
    async signOut(options = { scope: "global" }) {
      await this.initializePromise;
      return await this._acquireLock(-1, async () => {
        return await this._signOut(options);
      });
    }
    async _signOut({ scope } = { scope: "global" }) {
      return await this._useSession(async (result) => {
        var _a;
        const { data, error: sessionError } = result;
        if (sessionError) {
          return { error: sessionError };
        }
        const accessToken = (_a = data.session) === null || _a === void 0 ? void 0 : _a.access_token;
        if (accessToken) {
          const { error: error3 } = await this.admin.signOut(accessToken, scope);
          if (error3) {
            if (!(isAuthApiError(error3) && (error3.status === 404 || error3.status === 401 || error3.status === 403))) {
              return { error: error3 };
            }
          }
        }
        if (scope !== "others") {
          await this._removeSession();
          await removeItemAsync(this.storage, `${this.storageKey}-code-verifier`);
        }
        return { error: null };
      });
    }
    /**
     * Receive a notification every time an auth event happens.
     * @param callback A callback function to be invoked when an auth event happens.
     */
    onAuthStateChange(callback3) {
      const id = uuid();
      const subscription = {
        id,
        callback: callback3,
        unsubscribe: () => {
          this._debug("#unsubscribe()", "state change callback with id removed", id);
          this.stateChangeEmitters.delete(id);
        }
      };
      this._debug("#onAuthStateChange()", "registered callback with id", id);
      this.stateChangeEmitters.set(id, subscription);
      (async () => {
        await this.initializePromise;
        await this._acquireLock(-1, async () => {
          this._emitInitialSession(id);
        });
      })();
      return { data: { subscription } };
    }
    async _emitInitialSession(id) {
      return await this._useSession(async (result) => {
        var _a, _b;
        try {
          const { data: { session }, error: error3 } = result;
          if (error3)
            throw error3;
          await ((_a = this.stateChangeEmitters.get(id)) === null || _a === void 0 ? void 0 : _a.callback("INITIAL_SESSION", session));
          this._debug("INITIAL_SESSION", "callback id", id, "session", session);
        } catch (err) {
          await ((_b = this.stateChangeEmitters.get(id)) === null || _b === void 0 ? void 0 : _b.callback("INITIAL_SESSION", null));
          this._debug("INITIAL_SESSION", "callback id", id, "error", err);
          console.error(err);
        }
      });
    }
    /**
     * Sends a password reset request to an email address. This method supports the PKCE flow.
     *
     * @param email The email address of the user.
     * @param options.redirectTo The URL to send the user to after they click the password reset link.
     * @param options.captchaToken Verification token received when the user completes the captcha on the site.
     */
    async resetPasswordForEmail(email, options = {}) {
      let codeChallenge = null;
      let codeChallengeMethod = null;
      if (this.flowType === "pkce") {
        ;
        [codeChallenge, codeChallengeMethod] = await getCodeChallengeAndMethod(
          this.storage,
          this.storageKey,
          true
          // isPasswordRecovery
        );
      }
      try {
        return await _request(this.fetch, "POST", `${this.url}/recover`, {
          body: {
            email,
            code_challenge: codeChallenge,
            code_challenge_method: codeChallengeMethod,
            gotrue_meta_security: { captcha_token: options.captchaToken }
          },
          headers: this.headers,
          redirectTo: options.redirectTo
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Gets all the identities linked to a user.
     */
    async getUserIdentities() {
      var _a;
      try {
        const { data, error: error3 } = await this.getUser();
        if (error3)
          throw error3;
        return { data: { identities: (_a = data.user.identities) !== null && _a !== void 0 ? _a : [] }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Links an oauth identity to an existing user.
     * This method supports the PKCE flow.
     */
    async linkIdentity(credentials2) {
      var _a;
      try {
        const { data, error: error3 } = await this._useSession(async (result) => {
          var _a2, _b, _c, _d, _e;
          const { data: data2, error: error4 } = result;
          if (error4)
            throw error4;
          const url = await this._getUrlForProvider(`${this.url}/user/identities/authorize`, credentials2.provider, {
            redirectTo: (_a2 = credentials2.options) === null || _a2 === void 0 ? void 0 : _a2.redirectTo,
            scopes: (_b = credentials2.options) === null || _b === void 0 ? void 0 : _b.scopes,
            queryParams: (_c = credentials2.options) === null || _c === void 0 ? void 0 : _c.queryParams,
            skipBrowserRedirect: true
          });
          return await _request(this.fetch, "GET", url, {
            headers: this.headers,
            jwt: (_e = (_d = data2.session) === null || _d === void 0 ? void 0 : _d.access_token) !== null && _e !== void 0 ? _e : void 0
          });
        });
        if (error3)
          throw error3;
        if (isBrowser() && !((_a = credentials2.options) === null || _a === void 0 ? void 0 : _a.skipBrowserRedirect)) {
          window.location.assign(data === null || data === void 0 ? void 0 : data.url);
        }
        return { data: { provider: credentials2.provider, url: data === null || data === void 0 ? void 0 : data.url }, error: null };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: { provider: credentials2.provider, url: null }, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Unlinks an identity from a user by deleting it. The user will no longer be able to sign in with that identity once it's unlinked.
     */
    async unlinkIdentity(identity2) {
      try {
        return await this._useSession(async (result) => {
          var _a, _b;
          const { data, error: error3 } = result;
          if (error3) {
            throw error3;
          }
          return await _request(this.fetch, "DELETE", `${this.url}/user/identities/${identity2.identity_id}`, {
            headers: this.headers,
            jwt: (_b = (_a = data.session) === null || _a === void 0 ? void 0 : _a.access_token) !== null && _b !== void 0 ? _b : void 0
          });
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * Generates a new JWT.
     * @param refreshToken A valid refresh token that was returned on login.
     */
    async _refreshAccessToken(refreshToken) {
      const debugName = `#_refreshAccessToken(${refreshToken.substring(0, 5)}...)`;
      this._debug(debugName, "begin");
      try {
        const startedAt = Date.now();
        return await retryable(async (attempt) => {
          if (attempt > 0) {
            await sleep(200 * Math.pow(2, attempt - 1));
          }
          this._debug(debugName, "refreshing attempt", attempt);
          return await _request(this.fetch, "POST", `${this.url}/token?grant_type=refresh_token`, {
            body: { refresh_token: refreshToken },
            headers: this.headers,
            xform: _sessionResponse
          });
        }, (attempt, error3) => {
          const nextBackOffInterval = 200 * Math.pow(2, attempt);
          return error3 && isAuthRetryableFetchError(error3) && // retryable only if the request can be sent before the backoff overflows the tick duration
          Date.now() + nextBackOffInterval - startedAt < AUTO_REFRESH_TICK_DURATION_MS;
        });
      } catch (error3) {
        this._debug(debugName, "error", error3);
        if (isAuthError(error3)) {
          return { data: { session: null, user: null }, error: error3 };
        }
        throw error3;
      } finally {
        this._debug(debugName, "end");
      }
    }
    _isValidSession(maybeSession) {
      const isValidSession = typeof maybeSession === "object" && maybeSession !== null && "access_token" in maybeSession && "refresh_token" in maybeSession && "expires_at" in maybeSession;
      return isValidSession;
    }
    async _handleProviderSignIn(provider, options) {
      const url = await this._getUrlForProvider(`${this.url}/authorize`, provider, {
        redirectTo: options.redirectTo,
        scopes: options.scopes,
        queryParams: options.queryParams
      });
      this._debug("#_handleProviderSignIn()", "provider", provider, "options", options, "url", url);
      if (isBrowser() && !options.skipBrowserRedirect) {
        window.location.assign(url);
      }
      return { data: { provider, url }, error: null };
    }
    /**
     * Recovers the session from LocalStorage and refreshes the token
     * Note: this method is async to accommodate for AsyncStorage e.g. in React native.
     */
    async _recoverAndRefresh() {
      var _a, _b;
      const debugName = "#_recoverAndRefresh()";
      this._debug(debugName, "begin");
      try {
        const currentSession = await getItemAsync(this.storage, this.storageKey);
        if (currentSession && this.userStorage) {
          let maybeUser = await getItemAsync(this.userStorage, this.storageKey + "-user");
          if (!this.storage.isServer && Object.is(this.storage, this.userStorage) && !maybeUser) {
            maybeUser = { user: currentSession.user };
            await setItemAsync(this.userStorage, this.storageKey + "-user", maybeUser);
          }
          currentSession.user = (_a = maybeUser === null || maybeUser === void 0 ? void 0 : maybeUser.user) !== null && _a !== void 0 ? _a : userNotAvailableProxy();
        } else if (currentSession && !currentSession.user) {
          if (!currentSession.user) {
            const separateUser = await getItemAsync(this.storage, this.storageKey + "-user");
            if (separateUser && (separateUser === null || separateUser === void 0 ? void 0 : separateUser.user)) {
              currentSession.user = separateUser.user;
              await removeItemAsync(this.storage, this.storageKey + "-user");
              await setItemAsync(this.storage, this.storageKey, currentSession);
            } else {
              currentSession.user = userNotAvailableProxy();
            }
          }
        }
        this._debug(debugName, "session from storage", currentSession);
        if (!this._isValidSession(currentSession)) {
          this._debug(debugName, "session is not valid");
          if (currentSession !== null) {
            await this._removeSession();
          }
          return;
        }
        const expiresWithMargin = ((_b = currentSession.expires_at) !== null && _b !== void 0 ? _b : Infinity) * 1e3 - Date.now() < EXPIRY_MARGIN_MS;
        this._debug(debugName, `session has${expiresWithMargin ? "" : " not"} expired with margin of ${EXPIRY_MARGIN_MS}s`);
        if (expiresWithMargin) {
          if (this.autoRefreshToken && currentSession.refresh_token) {
            const { error: error3 } = await this._callRefreshToken(currentSession.refresh_token);
            if (error3) {
              console.error(error3);
              if (!isAuthRetryableFetchError(error3)) {
                this._debug(debugName, "refresh failed with a non-retryable error, removing the session", error3);
                await this._removeSession();
              }
            }
          }
        } else if (currentSession.user && currentSession.user.__isUserNotAvailableProxy === true) {
          try {
            const { data, error: userError } = await this._getUser(currentSession.access_token);
            if (!userError && (data === null || data === void 0 ? void 0 : data.user)) {
              currentSession.user = data.user;
              await this._saveSession(currentSession);
              await this._notifyAllSubscribers("SIGNED_IN", currentSession);
            } else {
              this._debug(debugName, "could not get user data, skipping SIGNED_IN notification");
            }
          } catch (getUserError) {
            console.error("Error getting user data:", getUserError);
            this._debug(debugName, "error getting user data, skipping SIGNED_IN notification", getUserError);
          }
        } else {
          await this._notifyAllSubscribers("SIGNED_IN", currentSession);
        }
      } catch (err) {
        this._debug(debugName, "error", err);
        console.error(err);
        return;
      } finally {
        this._debug(debugName, "end");
      }
    }
    async _callRefreshToken(refreshToken) {
      var _a, _b;
      if (!refreshToken) {
        throw new AuthSessionMissingError();
      }
      if (this.refreshingDeferred) {
        return this.refreshingDeferred.promise;
      }
      const debugName = `#_callRefreshToken(${refreshToken.substring(0, 5)}...)`;
      this._debug(debugName, "begin");
      try {
        this.refreshingDeferred = new Deferred();
        const { data, error: error3 } = await this._refreshAccessToken(refreshToken);
        if (error3)
          throw error3;
        if (!data.session)
          throw new AuthSessionMissingError();
        await this._saveSession(data.session);
        await this._notifyAllSubscribers("TOKEN_REFRESHED", data.session);
        const result = { session: data.session, error: null };
        this.refreshingDeferred.resolve(result);
        return result;
      } catch (error3) {
        this._debug(debugName, "error", error3);
        if (isAuthError(error3)) {
          const result = { session: null, error: error3 };
          if (!isAuthRetryableFetchError(error3)) {
            await this._removeSession();
          }
          (_a = this.refreshingDeferred) === null || _a === void 0 ? void 0 : _a.resolve(result);
          return result;
        }
        (_b = this.refreshingDeferred) === null || _b === void 0 ? void 0 : _b.reject(error3);
        throw error3;
      } finally {
        this.refreshingDeferred = null;
        this._debug(debugName, "end");
      }
    }
    async _notifyAllSubscribers(event, session, broadcast = true) {
      const debugName = `#_notifyAllSubscribers(${event})`;
      this._debug(debugName, "begin", session, `broadcast = ${broadcast}`);
      try {
        if (this.broadcastChannel && broadcast) {
          this.broadcastChannel.postMessage({ event, session });
        }
        const errors = [];
        const promises = Array.from(this.stateChangeEmitters.values()).map(async (x) => {
          try {
            await x.callback(event, session);
          } catch (e) {
            errors.push(e);
          }
        });
        await Promise.all(promises);
        if (errors.length > 0) {
          for (let i = 0; i < errors.length; i += 1) {
            console.error(errors[i]);
          }
          throw errors[0];
        }
      } finally {
        this._debug(debugName, "end");
      }
    }
    /**
     * set currentSession and currentUser
     * process to _startAutoRefreshToken if possible
     */
    async _saveSession(session) {
      this._debug("#_saveSession()", session);
      this.suppressGetSessionWarning = true;
      const sessionToProcess = Object.assign({}, session);
      const userIsProxy = sessionToProcess.user && sessionToProcess.user.__isUserNotAvailableProxy === true;
      if (this.userStorage) {
        if (!userIsProxy && sessionToProcess.user) {
          await setItemAsync(this.userStorage, this.storageKey + "-user", {
            user: sessionToProcess.user
          });
        } else if (userIsProxy) {
        }
        const mainSessionData = Object.assign({}, sessionToProcess);
        delete mainSessionData.user;
        const clonedMainSessionData = deepClone(mainSessionData);
        await setItemAsync(this.storage, this.storageKey, clonedMainSessionData);
      } else {
        const clonedSession = deepClone(sessionToProcess);
        await setItemAsync(this.storage, this.storageKey, clonedSession);
      }
    }
    async _removeSession() {
      this._debug("#_removeSession()");
      await removeItemAsync(this.storage, this.storageKey);
      await removeItemAsync(this.storage, this.storageKey + "-code-verifier");
      await removeItemAsync(this.storage, this.storageKey + "-user");
      if (this.userStorage) {
        await removeItemAsync(this.userStorage, this.storageKey + "-user");
      }
      await this._notifyAllSubscribers("SIGNED_OUT", null);
    }
    /**
     * Removes any registered visibilitychange callback.
     *
     * {@see #startAutoRefresh}
     * {@see #stopAutoRefresh}
     */
    _removeVisibilityChangedCallback() {
      this._debug("#_removeVisibilityChangedCallback()");
      const callback3 = this.visibilityChangedCallback;
      this.visibilityChangedCallback = null;
      try {
        if (callback3 && isBrowser() && (window === null || window === void 0 ? void 0 : window.removeEventListener)) {
          window.removeEventListener("visibilitychange", callback3);
        }
      } catch (e) {
        console.error("removing visibilitychange callback failed", e);
      }
    }
    /**
     * This is the private implementation of {@link #startAutoRefresh}. Use this
     * within the library.
     */
    async _startAutoRefresh() {
      await this._stopAutoRefresh();
      this._debug("#_startAutoRefresh()");
      const ticker = setInterval(() => this._autoRefreshTokenTick(), AUTO_REFRESH_TICK_DURATION_MS);
      this.autoRefreshTicker = ticker;
      if (ticker && typeof ticker === "object" && typeof ticker.unref === "function") {
        ticker.unref();
      } else if (typeof Deno !== "undefined" && typeof Deno.unrefTimer === "function") {
        Deno.unrefTimer(ticker);
      }
      setTimeout(async () => {
        await this.initializePromise;
        await this._autoRefreshTokenTick();
      }, 0);
    }
    /**
     * This is the private implementation of {@link #stopAutoRefresh}. Use this
     * within the library.
     */
    async _stopAutoRefresh() {
      this._debug("#_stopAutoRefresh()");
      const ticker = this.autoRefreshTicker;
      this.autoRefreshTicker = null;
      if (ticker) {
        clearInterval(ticker);
      }
    }
    /**
     * Starts an auto-refresh process in the background. The session is checked
     * every few seconds. Close to the time of expiration a process is started to
     * refresh the session. If refreshing fails it will be retried for as long as
     * necessary.
     *
     * If you set the {@link GoTrueClientOptions#autoRefreshToken} you don't need
     * to call this function, it will be called for you.
     *
     * On browsers the refresh process works only when the tab/window is in the
     * foreground to conserve resources as well as prevent race conditions and
     * flooding auth with requests. If you call this method any managed
     * visibility change callback will be removed and you must manage visibility
     * changes on your own.
     *
     * On non-browser platforms the refresh process works *continuously* in the
     * background, which may not be desirable. You should hook into your
     * platform's foreground indication mechanism and call these methods
     * appropriately to conserve resources.
     *
     * {@see #stopAutoRefresh}
     */
    async startAutoRefresh() {
      this._removeVisibilityChangedCallback();
      await this._startAutoRefresh();
    }
    /**
     * Stops an active auto refresh process running in the background (if any).
     *
     * If you call this method any managed visibility change callback will be
     * removed and you must manage visibility changes on your own.
     *
     * See {@link #startAutoRefresh} for more details.
     */
    async stopAutoRefresh() {
      this._removeVisibilityChangedCallback();
      await this._stopAutoRefresh();
    }
    /**
     * Runs the auto refresh token tick.
     */
    async _autoRefreshTokenTick() {
      this._debug("#_autoRefreshTokenTick()", "begin");
      try {
        await this._acquireLock(0, async () => {
          try {
            const now = Date.now();
            try {
              return await this._useSession(async (result) => {
                const { data: { session } } = result;
                if (!session || !session.refresh_token || !session.expires_at) {
                  this._debug("#_autoRefreshTokenTick()", "no session");
                  return;
                }
                const expiresInTicks = Math.floor((session.expires_at * 1e3 - now) / AUTO_REFRESH_TICK_DURATION_MS);
                this._debug("#_autoRefreshTokenTick()", `access token expires in ${expiresInTicks} ticks, a tick lasts ${AUTO_REFRESH_TICK_DURATION_MS}ms, refresh threshold is ${AUTO_REFRESH_TICK_THRESHOLD} ticks`);
                if (expiresInTicks <= AUTO_REFRESH_TICK_THRESHOLD) {
                  await this._callRefreshToken(session.refresh_token);
                }
              });
            } catch (e) {
              console.error("Auto refresh tick failed with error. This is likely a transient error.", e);
            }
          } finally {
            this._debug("#_autoRefreshTokenTick()", "end");
          }
        });
      } catch (e) {
        if (e.isAcquireTimeout || e instanceof LockAcquireTimeoutError) {
          this._debug("auto refresh token tick lock not available");
        } else {
          throw e;
        }
      }
    }
    /**
     * Registers callbacks on the browser / platform, which in-turn run
     * algorithms when the browser window/tab are in foreground. On non-browser
     * platforms it assumes always foreground.
     */
    async _handleVisibilityChange() {
      this._debug("#_handleVisibilityChange()");
      if (!isBrowser() || !(window === null || window === void 0 ? void 0 : window.addEventListener)) {
        if (this.autoRefreshToken) {
          this.startAutoRefresh();
        }
        return false;
      }
      try {
        this.visibilityChangedCallback = async () => await this._onVisibilityChanged(false);
        window === null || window === void 0 ? void 0 : window.addEventListener("visibilitychange", this.visibilityChangedCallback);
        await this._onVisibilityChanged(true);
      } catch (error3) {
        console.error("_handleVisibilityChange", error3);
      }
    }
    /**
     * Callback registered with `window.addEventListener('visibilitychange')`.
     */
    async _onVisibilityChanged(calledFromInitialize) {
      const methodName = `#_onVisibilityChanged(${calledFromInitialize})`;
      this._debug(methodName, "visibilityState", document.visibilityState);
      if (document.visibilityState === "visible") {
        if (this.autoRefreshToken) {
          this._startAutoRefresh();
        }
        if (!calledFromInitialize) {
          await this.initializePromise;
          await this._acquireLock(-1, async () => {
            if (document.visibilityState !== "visible") {
              this._debug(methodName, "acquired the lock to recover the session, but the browser visibilityState is no longer visible, aborting");
              return;
            }
            await this._recoverAndRefresh();
          });
        }
      } else if (document.visibilityState === "hidden") {
        if (this.autoRefreshToken) {
          this._stopAutoRefresh();
        }
      }
    }
    /**
     * Generates the relevant login URL for a third-party provider.
     * @param options.redirectTo A URL or mobile address to send the user to after they are confirmed.
     * @param options.scopes A space-separated list of scopes granted to the OAuth application.
     * @param options.queryParams An object of key-value pairs containing query parameters granted to the OAuth application.
     */
    async _getUrlForProvider(url, provider, options) {
      const urlParams = [`provider=${encodeURIComponent(provider)}`];
      if (options === null || options === void 0 ? void 0 : options.redirectTo) {
        urlParams.push(`redirect_to=${encodeURIComponent(options.redirectTo)}`);
      }
      if (options === null || options === void 0 ? void 0 : options.scopes) {
        urlParams.push(`scopes=${encodeURIComponent(options.scopes)}`);
      }
      if (this.flowType === "pkce") {
        const [codeChallenge, codeChallengeMethod] = await getCodeChallengeAndMethod(this.storage, this.storageKey);
        const flowParams = new URLSearchParams({
          code_challenge: `${encodeURIComponent(codeChallenge)}`,
          code_challenge_method: `${encodeURIComponent(codeChallengeMethod)}`
        });
        urlParams.push(flowParams.toString());
      }
      if (options === null || options === void 0 ? void 0 : options.queryParams) {
        const query = new URLSearchParams(options.queryParams);
        urlParams.push(query.toString());
      }
      if (options === null || options === void 0 ? void 0 : options.skipBrowserRedirect) {
        urlParams.push(`skip_http_redirect=${options.skipBrowserRedirect}`);
      }
      return `${url}?${urlParams.join("&")}`;
    }
    async _unenroll(params) {
      try {
        return await this._useSession(async (result) => {
          var _a;
          const { data: sessionData, error: sessionError } = result;
          if (sessionError) {
            return { data: null, error: sessionError };
          }
          return await _request(this.fetch, "DELETE", `${this.url}/factors/${params.factorId}`, {
            headers: this.headers,
            jwt: (_a = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a === void 0 ? void 0 : _a.access_token
          });
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    async _enroll(params) {
      try {
        return await this._useSession(async (result) => {
          var _a, _b;
          const { data: sessionData, error: sessionError } = result;
          if (sessionError) {
            return { data: null, error: sessionError };
          }
          const body = Object.assign({ friendly_name: params.friendlyName, factor_type: params.factorType }, params.factorType === "phone" ? { phone: params.phone } : { issuer: params.issuer });
          const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/factors`, {
            body,
            headers: this.headers,
            jwt: (_a = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a === void 0 ? void 0 : _a.access_token
          });
          if (error3) {
            return { data: null, error: error3 };
          }
          if (params.factorType === "totp" && ((_b = data === null || data === void 0 ? void 0 : data.totp) === null || _b === void 0 ? void 0 : _b.qr_code)) {
            data.totp.qr_code = `data:image/svg+xml;utf-8,${data.totp.qr_code}`;
          }
          return { data, error: null };
        });
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
    /**
     * {@see GoTrueMFAApi#verify}
     */
    async _verify(params) {
      return this._acquireLock(-1, async () => {
        try {
          return await this._useSession(async (result) => {
            var _a;
            const { data: sessionData, error: sessionError } = result;
            if (sessionError) {
              return { data: null, error: sessionError };
            }
            const { data, error: error3 } = await _request(this.fetch, "POST", `${this.url}/factors/${params.factorId}/verify`, {
              body: { code: params.code, challenge_id: params.challengeId },
              headers: this.headers,
              jwt: (_a = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a === void 0 ? void 0 : _a.access_token
            });
            if (error3) {
              return { data: null, error: error3 };
            }
            await this._saveSession(Object.assign({ expires_at: Math.round(Date.now() / 1e3) + data.expires_in }, data));
            await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED", data);
            return { data, error: error3 };
          });
        } catch (error3) {
          if (isAuthError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * {@see GoTrueMFAApi#challenge}
     */
    async _challenge(params) {
      return this._acquireLock(-1, async () => {
        try {
          return await this._useSession(async (result) => {
            var _a;
            const { data: sessionData, error: sessionError } = result;
            if (sessionError) {
              return { data: null, error: sessionError };
            }
            return await _request(this.fetch, "POST", `${this.url}/factors/${params.factorId}/challenge`, {
              body: { channel: params.channel },
              headers: this.headers,
              jwt: (_a = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _a === void 0 ? void 0 : _a.access_token
            });
          });
        } catch (error3) {
          if (isAuthError(error3)) {
            return { data: null, error: error3 };
          }
          throw error3;
        }
      });
    }
    /**
     * {@see GoTrueMFAApi#challengeAndVerify}
     */
    async _challengeAndVerify(params) {
      const { data: challengeData, error: challengeError } = await this._challenge({
        factorId: params.factorId
      });
      if (challengeError) {
        return { data: null, error: challengeError };
      }
      return await this._verify({
        factorId: params.factorId,
        challengeId: challengeData.id,
        code: params.code
      });
    }
    /**
     * {@see GoTrueMFAApi#listFactors}
     */
    async _listFactors() {
      const { data: { user }, error: userError } = await this.getUser();
      if (userError) {
        return { data: null, error: userError };
      }
      const factors = (user === null || user === void 0 ? void 0 : user.factors) || [];
      const totp = factors.filter((factor) => factor.factor_type === "totp" && factor.status === "verified");
      const phone = factors.filter((factor) => factor.factor_type === "phone" && factor.status === "verified");
      return {
        data: {
          all: factors,
          totp,
          phone
        },
        error: null
      };
    }
    /**
     * {@see GoTrueMFAApi#getAuthenticatorAssuranceLevel}
     */
    async _getAuthenticatorAssuranceLevel() {
      return this._acquireLock(-1, async () => {
        return await this._useSession(async (result) => {
          var _a, _b;
          const { data: { session }, error: sessionError } = result;
          if (sessionError) {
            return { data: null, error: sessionError };
          }
          if (!session) {
            return {
              data: { currentLevel: null, nextLevel: null, currentAuthenticationMethods: [] },
              error: null
            };
          }
          const { payload } = decodeJWT(session.access_token);
          let currentLevel = null;
          if (payload.aal) {
            currentLevel = payload.aal;
          }
          let nextLevel = currentLevel;
          const verifiedFactors = (_b = (_a = session.user.factors) === null || _a === void 0 ? void 0 : _a.filter((factor) => factor.status === "verified")) !== null && _b !== void 0 ? _b : [];
          if (verifiedFactors.length > 0) {
            nextLevel = "aal2";
          }
          const currentAuthenticationMethods = payload.amr || [];
          return { data: { currentLevel, nextLevel, currentAuthenticationMethods }, error: null };
        });
      });
    }
    async fetchJwk(kid, jwks = { keys: [] }) {
      let jwk = jwks.keys.find((key) => key.kid === kid);
      if (jwk) {
        return jwk;
      }
      const now = Date.now();
      jwk = this.jwks.keys.find((key) => key.kid === kid);
      if (jwk && this.jwks_cached_at + JWKS_TTL > now) {
        return jwk;
      }
      const { data, error: error3 } = await _request(this.fetch, "GET", `${this.url}/.well-known/jwks.json`, {
        headers: this.headers
      });
      if (error3) {
        throw error3;
      }
      if (!data.keys || data.keys.length === 0) {
        return null;
      }
      this.jwks = data;
      this.jwks_cached_at = now;
      jwk = data.keys.find((key) => key.kid === kid);
      if (!jwk) {
        return null;
      }
      return jwk;
    }
    /**
     * Extracts the JWT claims present in the access token by first verifying the
     * JWT against the server's JSON Web Key Set endpoint
     * `/.well-known/jwks.json` which is often cached, resulting in significantly
     * faster responses. Prefer this method over {@link #getUser} which always
     * sends a request to the Auth server for each JWT.
     *
     * If the project is not using an asymmetric JWT signing key (like ECC or
     * RSA) it always sends a request to the Auth server (similar to {@link
     * #getUser}) to verify the JWT.
     *
     * @param jwt An optional specific JWT you wish to verify, not the one you
     *            can obtain from {@link #getSession}.
     * @param options Various additional options that allow you to customize the
     *                behavior of this method.
     */
    async getClaims(jwt, options = {}) {
      try {
        let token = jwt;
        if (!token) {
          const { data, error: error3 } = await this.getSession();
          if (error3 || !data.session) {
            return { data: null, error: error3 };
          }
          token = data.session.access_token;
        }
        const { header: header2, payload, signature, raw: { header: rawHeader, payload: rawPayload } } = decodeJWT(token);
        if (!(options === null || options === void 0 ? void 0 : options.allowExpired)) {
          validateExp(payload.exp);
        }
        const signingKey = !header2.alg || header2.alg.startsWith("HS") || !header2.kid || !("crypto" in globalThis && "subtle" in globalThis.crypto) ? null : await this.fetchJwk(header2.kid, (options === null || options === void 0 ? void 0 : options.keys) ? { keys: options.keys } : options === null || options === void 0 ? void 0 : options.jwks);
        if (!signingKey) {
          const { error: error3 } = await this.getUser(token);
          if (error3) {
            throw error3;
          }
          return {
            data: {
              claims: payload,
              header: header2,
              signature
            },
            error: null
          };
        }
        const algorithm = getAlgorithm(header2.alg);
        const publicKey = await crypto.subtle.importKey("jwk", signingKey, algorithm, true, [
          "verify"
        ]);
        const isValid = await crypto.subtle.verify(algorithm, publicKey, signature, stringToUint8Array(`${rawHeader}.${rawPayload}`));
        if (!isValid) {
          throw new AuthInvalidJwtError("Invalid JWT signature");
        }
        return {
          data: {
            claims: payload,
            header: header2,
            signature
          },
          error: null
        };
      } catch (error3) {
        if (isAuthError(error3)) {
          return { data: null, error: error3 };
        }
        throw error3;
      }
    }
  };
  GoTrueClient.nextInstanceID = 0;

  // node_modules/.pnpm/@supabase+auth-js@2.72.0/node_modules/@supabase/auth-js/dist/module/AuthClient.js
  var AuthClient = GoTrueClient;
  var AuthClient_default = AuthClient;

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/lib/SupabaseAuthClient.js
  var SupabaseAuthClient = class extends AuthClient_default {
    constructor(options) {
      super(options);
    }
  };

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/SupabaseClient.js
  var __awaiter10 = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var SupabaseClient = class {
    /**
     * Create a new client for use in the browser.
     * @param supabaseUrl The unique Supabase URL which is supplied when you create a new project in your project dashboard.
     * @param supabaseKey The unique Supabase Key which is supplied when you create a new project in your project dashboard.
     * @param options.db.schema You can switch in between schemas. The schema needs to be on the list of exposed schemas inside Supabase.
     * @param options.auth.autoRefreshToken Set to "true" if you want to automatically refresh the token before expiring.
     * @param options.auth.persistSession Set to "true" if you want to automatically save the user session into local storage.
     * @param options.auth.detectSessionInUrl Set to "true" if you want to automatically detects OAuth grants in the URL and signs in the user.
     * @param options.realtime Options passed along to realtime-js constructor.
     * @param options.storage Options passed along to the storage-js constructor.
     * @param options.global.fetch A custom fetch implementation.
     * @param options.global.headers Any additional headers to send with each network request.
     */
    constructor(supabaseUrl, supabaseKey, options) {
      var _a, _b, _c;
      this.supabaseUrl = supabaseUrl;
      this.supabaseKey = supabaseKey;
      const baseUrl = validateSupabaseUrl(supabaseUrl);
      if (!supabaseKey)
        throw new Error("supabaseKey is required.");
      this.realtimeUrl = new URL("realtime/v1", baseUrl);
      this.realtimeUrl.protocol = this.realtimeUrl.protocol.replace("http", "ws");
      this.authUrl = new URL("auth/v1", baseUrl);
      this.storageUrl = new URL("storage/v1", baseUrl);
      this.functionsUrl = new URL("functions/v1", baseUrl);
      const defaultStorageKey = `sb-${baseUrl.hostname.split(".")[0]}-auth-token`;
      const DEFAULTS = {
        db: DEFAULT_DB_OPTIONS,
        realtime: DEFAULT_REALTIME_OPTIONS,
        auth: Object.assign(Object.assign({}, DEFAULT_AUTH_OPTIONS), { storageKey: defaultStorageKey }),
        global: DEFAULT_GLOBAL_OPTIONS
      };
      const settings = applySettingDefaults(options !== null && options !== void 0 ? options : {}, DEFAULTS);
      this.storageKey = (_a = settings.auth.storageKey) !== null && _a !== void 0 ? _a : "";
      this.headers = (_b = settings.global.headers) !== null && _b !== void 0 ? _b : {};
      if (!settings.accessToken) {
        this.auth = this._initSupabaseAuthClient((_c = settings.auth) !== null && _c !== void 0 ? _c : {}, this.headers, settings.global.fetch);
      } else {
        this.accessToken = settings.accessToken;
        this.auth = new Proxy({}, {
          get: (_, prop) => {
            throw new Error(`@supabase/supabase-js: Supabase Client is configured with the accessToken option, accessing supabase.auth.${String(prop)} is not possible`);
          }
        });
      }
      this.fetch = fetchWithAuth(supabaseKey, this._getAccessToken.bind(this), settings.global.fetch);
      this.realtime = this._initRealtimeClient(Object.assign({ headers: this.headers, accessToken: this._getAccessToken.bind(this) }, settings.realtime));
      this.rest = new PostgrestClient(new URL("rest/v1", baseUrl).href, {
        headers: this.headers,
        schema: settings.db.schema,
        fetch: this.fetch
      });
      this.storage = new StorageClient(this.storageUrl.href, this.headers, this.fetch, options === null || options === void 0 ? void 0 : options.storage);
      if (!settings.accessToken) {
        this._listenForAuthEvents();
      }
    }
    /**
     * Supabase Functions allows you to deploy and invoke edge functions.
     */
    get functions() {
      return new FunctionsClient(this.functionsUrl.href, {
        headers: this.headers,
        customFetch: this.fetch
      });
    }
    /**
     * Perform a query on a table or a view.
     *
     * @param relation - The table or view name to query
     */
    from(relation) {
      return this.rest.from(relation);
    }
    // NOTE: signatures must be kept in sync with PostgrestClient.schema
    /**
     * Select a schema to query or perform an function (rpc) call.
     *
     * The schema needs to be on the list of exposed schemas inside Supabase.
     *
     * @param schema - The schema to query
     */
    schema(schema) {
      return this.rest.schema(schema);
    }
    // NOTE: signatures must be kept in sync with PostgrestClient.rpc
    /**
     * Perform a function call.
     *
     * @param fn - The function name to call
     * @param args - The arguments to pass to the function call
     * @param options - Named parameters
     * @param options.head - When set to `true`, `data` will not be returned.
     * Useful if you only need the count.
     * @param options.get - When set to `true`, the function will be called with
     * read-only access mode.
     * @param options.count - Count algorithm to use to count rows returned by the
     * function. Only applicable for [set-returning
     * functions](https://www.postgresql.org/docs/current/functions-srf.html).
     *
     * `"exact"`: Exact but slow count algorithm. Performs a `COUNT(*)` under the
     * hood.
     *
     * `"planned"`: Approximated but fast count algorithm. Uses the Postgres
     * statistics under the hood.
     *
     * `"estimated"`: Uses exact count for low numbers and planned count for high
     * numbers.
     */
    rpc(fn, args = {}, options = {}) {
      return this.rest.rpc(fn, args, options);
    }
    /**
     * Creates a Realtime channel with Broadcast, Presence, and Postgres Changes.
     *
     * @param {string} name - The name of the Realtime channel.
     * @param {Object} opts - The options to pass to the Realtime channel.
     *
     */
    channel(name, opts = { config: {} }) {
      return this.realtime.channel(name, opts);
    }
    /**
     * Returns all Realtime channels.
     */
    getChannels() {
      return this.realtime.getChannels();
    }
    /**
     * Unsubscribes and removes Realtime channel from Realtime client.
     *
     * @param {RealtimeChannel} channel - The name of the Realtime channel.
     *
     */
    removeChannel(channel) {
      return this.realtime.removeChannel(channel);
    }
    /**
     * Unsubscribes and removes all Realtime channels from Realtime client.
     */
    removeAllChannels() {
      return this.realtime.removeAllChannels();
    }
    _getAccessToken() {
      var _a, _b;
      return __awaiter10(this, void 0, void 0, function* () {
        if (this.accessToken) {
          return yield this.accessToken();
        }
        const { data } = yield this.auth.getSession();
        return (_b = (_a = data.session) === null || _a === void 0 ? void 0 : _a.access_token) !== null && _b !== void 0 ? _b : this.supabaseKey;
      });
    }
    _initSupabaseAuthClient({ autoRefreshToken, persistSession, detectSessionInUrl, storage, userStorage, storageKey, flowType, lock, debug }, headers, fetch3) {
      const authHeaders = {
        Authorization: `Bearer ${this.supabaseKey}`,
        apikey: `${this.supabaseKey}`
      };
      return new SupabaseAuthClient({
        url: this.authUrl.href,
        headers: Object.assign(Object.assign({}, authHeaders), headers),
        storageKey,
        autoRefreshToken,
        persistSession,
        detectSessionInUrl,
        storage,
        userStorage,
        flowType,
        lock,
        debug,
        fetch: fetch3,
        // auth checks if there is a custom authorizaiton header using this flag
        // so it knows whether to return an error when getUser is called with no session
        hasCustomAuthorizationHeader: Object.keys(this.headers).some((key) => key.toLowerCase() === "authorization")
      });
    }
    _initRealtimeClient(options) {
      return new RealtimeClient(this.realtimeUrl.href, Object.assign(Object.assign({}, options), { params: Object.assign({ apikey: this.supabaseKey }, options === null || options === void 0 ? void 0 : options.params) }));
    }
    _listenForAuthEvents() {
      let data = this.auth.onAuthStateChange((event, session) => {
        this._handleTokenChanged(event, "CLIENT", session === null || session === void 0 ? void 0 : session.access_token);
      });
      return data;
    }
    _handleTokenChanged(event, source, token) {
      if ((event === "TOKEN_REFRESHED" || event === "SIGNED_IN") && this.changedAccessToken !== token) {
        this.changedAccessToken = token;
        this.realtime.setAuth(token);
      } else if (event === "SIGNED_OUT") {
        this.realtime.setAuth();
        if (source == "STORAGE")
          this.auth.signOut();
        this.changedAccessToken = void 0;
      }
    }
  };

  // node_modules/.pnpm/@supabase+supabase-js@2.58.0/node_modules/@supabase/supabase-js/dist/module/index.js
  var createClient = (supabaseUrl, supabaseKey, options) => {
    return new SupabaseClient(supabaseUrl, supabaseKey, options);
  };
  function shouldShowDeprecationWarning() {
    if (typeof window !== "undefined") {
      return false;
    }
    if (typeof process === "undefined") {
      return false;
    }
    const processVersion = process["version"];
    if (processVersion === void 0 || processVersion === null) {
      return false;
    }
    const versionMatch = processVersion.match(/^v(\d+)\./);
    if (!versionMatch) {
      return false;
    }
    const majorVersion = parseInt(versionMatch[1], 10);
    return majorVersion <= 18;
  }
  if (shouldShowDeprecationWarning()) {
    console.warn(`\u26A0\uFE0F  Node.js 18 and below are deprecated and will no longer be supported in future versions of @supabase/supabase-js. Please upgrade to Node.js 20 or later. For more information, visit: https://github.com/orgs/supabase/discussions/37217`);
  }

  // web/cloud.js
  var cfg = window.ZIDE_CONFIG || {};
  var client = null;
  var callback2 = null;
  var currentUser = null;
  var profile = null;
  var signedOutRequested = sessionStorage.getItem("zide-explicit-logout") === "1";
  var epoch2 = 0;
  var authSequence = 0;
  var lastUserId = null;
  var page = 0;
  var filter = null;
  var state = { status: "signed_out", nickname: "", development: false };
  var el = (tag, text, cls) => {
    const node3 = document.createElement(tag);
    if (text !== void 0) node3.textContent = text;
    if (cls) node3.className = cls;
    return node3;
  };
  function emit2(value, persist = false) {
    if (persist) state = value;
    if (value.status === "authenticated") Chat.authenticate(!!value.development);
    if (value.status === "overlay_open") Chat.overlay(true);
    if (value.status === "overlay_closed") Chat.overlay(false);
    if (callback2) callback2(JSON.stringify(value));
  }
  function notify(message) {
    emit2({ status: "error", message });
  }
  function clearPrivateState() {
    Chat.logout();
    epoch2++;
    currentUser = null;
    profile = null;
    page = 0;
    filter = null;
    document.getElementById("account-overlay")?.remove();
    emit2({ status: "signed_out", nickname: "", development: false }, true);
  }
  function overlay(title) {
    document.getElementById("account-overlay")?.remove();
    const backdrop = el("section", void 0, "account-overlay");
    backdrop.id = "account-overlay";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    const panel2 = el("div", void 0, "account-panel");
    backdrop.append(panel2);
    panel2.append(el("h2", title));
    document.body.append(backdrop);
    emit2({ status: "overlay_open" });
    return panel2;
  }
  function closeOverlay() {
    document.getElementById("account-overlay")?.remove();
    emit2({ status: "overlay_closed" });
  }
  function btn(parent, title, action) {
    const button = el("button", title);
    button.type = "button";
    button.addEventListener("click", action);
    parent.append(button);
    return button;
  }
  async function loadProfile(user, sequence) {
    if (sequence !== authSequence) return;
    if (lastUserId !== user.id) {
      clearPrivateState();
      lastUserId = user.id;
    }
    currentUser = user;
    const ticket = epoch2;
    const { data, error: error3 } = await client.rpc("ensure_profile");
    if (ticket !== epoch2 || sequence !== authSequence) return;
    if (error3) {
      notify("\u767B\u5165\u5DF2\u9A57\u8B49\uFF0C\u4F46\u73A9\u5BB6\u8CC7\u6599\u8F09\u5165\u5931\u6557\u3002\u8ACB\u78BA\u8A8D migration \u5DF2\u5957\u7528\uFF0C\u6216\u91CD\u65B0\u767B\u5165\u3002");
      return;
    }
    profile = Array.isArray(data) ? data[0] : data;
    if (!profile.nickname_confirmed) return nicknameDialog();
    emit2({ status: "authenticated", nickname: profile.nickname, development: false }, true);
  }
  function nicknameDialog(editing = false) {
    if (!client || !currentUser || editing && state.development) {
      notify("\u8ACB\u5148\u4F7F\u7528 Google \u5E33\u865F\u767B\u5165\uFF0C\u518D\u66F4\u6539\u66B1\u7A31\u3002");
      return;
    }
    const panel2 = overlay(editing ? "\u66F4\u6539\u66B1\u7A31" : "\u7B2C\u4E00\u6B21\u4F86\uFF0C\u600E\u9EBC\u7A31\u547C\u4F60\uFF1F");
    panel2.classList.add("nickname-panel");
    panel2.append(el("p", editing ? "\u65B0\u7684\u540D\u5B57\u6703\u986F\u793A\u5728\u904A\u6232\u4E2D\u3002" : "\u53D6\u4E00\u500B\u904A\u6232\u4E2D\u4F7F\u7528\u7684\u540D\u5B57\u3002"));
    const form2 = el("form");
    panel2.append(form2);
    const label = el("label", "\u904A\u6232\u66B1\u7A31");
    const input2 = el("input");
    input2.id = "player-nickname";
    input2.autocomplete = "nickname";
    input2.value = profile?.nickname || "\u73A9\u5BB6";
    label.htmlFor = input2.id;
    label.append(input2);
    form2.append(label);
    const hint = el("p", "1\uFF5E24 \u5B57", "nickname-hint");
    form2.append(hint);
    input2.setAttribute("aria-describedby", "nickname-error");
    const errorLine = el("p", "", "account-message");
    errorLine.id = "nickname-error";
    errorLine.setAttribute("role", "status");
    form2.append(errorLine);
    const actions = el("div", void 0, "nickname-actions");
    form2.append(actions);
    const cancel = btn(actions, editing ? "\u53D6\u6D88" : "\u767B\u51FA", editing ? closeOverlay : logout);
    const submit2 = btn(actions, editing ? "\u5132\u5B58\u66B1\u7A31" : "\u78BA\u8A8D\u66B1\u7A31", () => {
    });
    submit2.type = "submit";
    submit2.className = "account-primary";
    let pending = false;
    input2.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault();
    });
    form2.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (pending) return;
      const nickname = input2.value.trim();
      if (!nickname || [...nickname].length > 24) {
        errorLine.textContent = "\u8ACB\u8F38\u5165 1\uFF5E24 \u5B57\u3002";
        input2.focus();
        return;
      }
      const ticket = epoch2;
      const id = currentUser?.id;
      if (!id) return;
      pending = true;
      submit2.disabled = true;
      cancel.disabled = true;
      input2.disabled = true;
      submit2.textContent = "\u5132\u5B58\u4E2D\u2026";
      errorLine.textContent = "";
      try {
        const { data, error: error3 } = await client.from("profiles").update({ nickname, nickname_confirmed: true }).eq("id", id).select("id,nickname,nickname_confirmed").single();
        if (ticket !== epoch2 || currentUser?.id !== id) return;
        if (error3) throw error3;
        profile = data;
        if (panel2.isConnected) closeOverlay();
        emit2({ status: "authenticated", nickname: data.nickname, development: false }, true);
      } catch {
        if (ticket === epoch2 && panel2.isConnected) errorLine.textContent = "\u66B1\u7A31\u672A\u5132\u5B58\uFF0C\u8ACB\u6AA2\u67E5\u7DB2\u8DEF\u5F8C\u518D\u8A66\u4E00\u6B21\u3002";
      } finally {
        pending = false;
        submit2.disabled = false;
        cancel.disabled = false;
        input2.disabled = false;
        submit2.textContent = editing ? "\u5132\u5B58\u66B1\u7A31" : "\u78BA\u8A8D\u66B1\u7A31";
      }
    });
    input2.focus();
    input2.select();
  }
  async function login() {
    if (!client) {
      notify("\u5C1A\u672A\u8A2D\u5B9A Supabase URL\u3001publishable key \u8207 Google provider\u3002\u53EF\u4F7F\u7528\u958B\u767C\u66FF\u8EAB\u6E2C\u8A66\u623F\u9593\u3002\u771F\u5BE6\u767B\u5165\u5C1A\u672A\u9A57\u8B49\u3002");
      return;
    }
    signedOutRequested = false;
    sessionStorage.removeItem("zide-explicit-logout");
    const { error: error3 } = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: cfg.redirectUrl || new URL("./index.html", location.href).href, scopes: "openid email profile", queryParams: { prompt: "select_account" } } });
    if (error3) notify("Google \u767B\u5165\u7121\u6CD5\u555F\u52D5\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66\u6216\u6AA2\u67E5 OAuth \u8A2D\u5B9A\u3002");
  }
  async function logout() {
    authSequence++;
    lastUserId = null;
    signedOutRequested = true;
    sessionStorage.setItem("zide-explicit-logout", "1");
    clearPrivateState();
    if (client) {
      client.auth.stopAutoRefresh();
      try {
        const { error: error3 } = await client.auth.signOut({ scope: "local" });
        if (error3) notify("\u672C\u6A5F\u5DF2\u767B\u51FA\u3002\u4F3A\u670D\u5668\u64A4\u92B7\u8ACB\u6C42\u672A\u78BA\u8A8D\uFF0C\u53EF\u7A0D\u5F8C\u91CD\u8A66\u3002");
      } finally {
        localStorage.removeItem("zide-auth-v1");
        localStorage.removeItem("zide-auth-v1-code-verifier");
      }
    }
  }
  async function save(payload) {
    if (!client || !currentUser) {
      notify("\u672A\u540C\u6B65\uFF1A\u8ACB\u5148\u4F7F\u7528 Google \u5E33\u865F\u767B\u5165\u3002");
      return;
    }
    const ticket = epoch2;
    const params = Object.fromEntries(["p_request_id", "p_mode", "p_player_count", "p_seat", "p_appearance", "p_self_role", "p_duration_seconds", "p_event_ids", "p_demo_actions", "p_rounds"].map((k) => [k, payload[k]]));
    const { data, error: error3 } = await client.rpc("save_learning_record", params);
    if (ticket !== epoch2) return;
    if (error3) {
      emit2({ status: "save_result", message: error3.code === "PGRST202" ? "\u56DE\u9867\u5C1A\u672A\u540C\u6B65\uFF0C\u8ACB\u5148\u5957\u7528\u5B78\u7FD2\u7D00\u9304\u8CC7\u6599\u5EAB\u66F4\u65B0\u3002" : "\u56DE\u9867\u5C1A\u672A\u540C\u6B65\uFF0C\u8ACB\u5728\u9078\u55AE\u6309\u300C\u4FDD\u5B58\u6E2C\u8A66\u7D00\u9304\u300D\u91CD\u8A66\u3002" });
      return;
    }
    emit2({ status: "save_result", message: "\u2713  \u672C\u5C40\u4E8B\u4EF6\u56DE\u9867\u5DF2\u540C\u6B65", recordId: data });
  }
  var roleLabels = { chief: "\u8CC7\u5B89\u9577", insider: "\u5167\u9B3C\uFF08\u50C5\u81EA\u5DF1\u53EF\u898B\uFF09", engineer: "\u85CD\u968A\u5DE5\u7A0B\u5E2B\uFF08\u50C5\u81EA\u5DF1\u53EF\u898B\uFF09", security: "\u8CC7\u5B89\u5718\u968A", hacker: "\u99ED\u5BA2\u5718\u968A" };
  async function history() {
    if (!client || !currentUser) {
      notify("\u8ACB\u5148\u767B\u5165 Google \u5E33\u865F\uFF0C\u518D\u67E5\u770B\u81EA\u5DF1\u7684\u96F2\u7AEF\u7D00\u9304\u3002");
      return;
    }
    const ticket = epoch2, requestedPage = page, requestedFilter = filter;
    const panel2 = overlay("\u6211\u7684\u7D00\u9304");
    panel2.classList.add("learning-panel");
    const header2 = el("div", void 0, "account-controls");
    panel2.append(header2);
    const select2 = el("select");
    select2.setAttribute("aria-label", "\u4F9D\u6A21\u5F0F\u7BE9\u9078");
    for (const [value, label] of [["", "\u6240\u6709\u6A21\u5F0F"], ["game1", "Game 1"], ["game2", "Game 2"]]) {
      const option = el("option", label);
      option.value = value;
      select2.append(option);
    }
    select2.value = filter || "";
    select2.onchange = () => {
      filter = select2.value || null;
      page = 0;
      history();
    };
    header2.append(select2);
    btn(header2, "\u95DC\u9589", closeOverlay);
    const list = el("div", void 0, "record-list");
    panel2.append(list);
    list.append(el("p", "\u6B63\u5728\u8B80\u53D6\u96F2\u7AEF\u7D00\u9304\u2026"));
    const [{ data, error: error3 }, { data: stats, error: statsError }] = await Promise.all([client.rpc("my_history", { p_mode: filter, p_page: page }), client.rpc("my_verified_statistics")]);
    if (ticket !== epoch2 || !panel2.isConnected || requestedPage !== page || requestedFilter !== filter) return;
    list.replaceChildren();
    if (error3) {
      list.append(el("p", "\u8B80\u53D6\u5931\u6557\uFF0C\u6C92\u6709\u4F7F\u7528\u5176\u4ED6\u5E33\u865F\u6216\u672C\u6A5F\u5FEB\u53D6\u4EE3\u66FF\u3002"));
      btn(list, "\u91CD\u8A66", history);
      return;
    }
    const statsLine = statsError ? "\u6B63\u5F0F\u6230\u7E3E\u66AB\u6642\u7121\u6CD5\u8B80\u53D6" : `\u6B63\u5F0F\u5DF2\u9A57\u8B49\u5C0D\u5C40 ${stats.completed} \u5834\u3000\u52DD\u5834 ${stats.wins}\u3000${stats.completed ? "\u52DD\u7387 " + Math.round(stats.wins / stats.completed * 100) + "%" : "\u5C1A\u7121\u52DD\u7387"}`;
    list.append(el("p", statsLine, "statistics"));
    if (!data.items.length) list.append(el("p", "\u9084\u6C92\u6709\u6B64\u6A21\u5F0F\u7684\u7D00\u9304\u3002\u767B\u5165\u5F8C\u5B8C\u6210\u6BCF\u8F2A\u5224\u5B9A\uFF0C\u4E8B\u4EF6\u56DE\u9867\u6703\u81EA\u52D5\u4FDD\u5B58\u3002", "empty-state"));
    for (const item of data.items) {
      const article = el("article", void 0, "record");
      list.append(article);
      article.append(el("strong", `${item.mode.toUpperCase()}\u3000${item.is_test ? "\u539F\u578B\u6E2C\u8A66" : "\u6B63\u5F0F\u5C0D\u5C40"}`));
      article.append(el("p", new Date(item.started_at).toLocaleString("zh-TW")));
      const completed = item.status === "completed" && item.verification_status === "verified" && !item.is_test;
      article.append(el("p", `${completed ? "\u5DF2\u5B8C\u6210" : "\u672A\u5B8C\u6210"} / ${item.verification_status === "verified" ? "\u5DF2\u9A57\u8B49" : "\u672A\u9A57\u8B49"}\u3000${Math.floor((item.duration_seconds || 0) / 60)} \u5206 ${(item.duration_seconds || 0) % 60} \u79D2`));
      article.append(el("p", `\u6211\u7684\u9663\u71DF\uFF0F\u8EAB\u5206\uFF1A${roleLabels[item.self_role] || "\u672A\u63ED\u9732"}\u3000\u7D50\u679C\uFF1A${completed ? { win: "\u52DD\u5229", loss: "\u843D\u6557", draw: "\u5E73\u624B" }[item.personal_result] || "\u5F85\u78BA\u8A8D" : "\u672A\u7D50\u7B97"}`));
      const rounds = item.rounds.filter((r) => r.round_index > 0);
      article.append(el("p", rounds.length ? `\u5DF2\u8A18\u9304 ${rounds.length} \u8F2A\uFF0C\u5C55\u958B\u4E8B\u4EF6\u67E5\u770B\u89E3\u6CD5` : "\u820A\u7D00\u9304\u50C5\u6709\u958B\u5C40\u4E8B\u4EF6\uFF0C\u6C92\u6709\u56DE\u5408\u5224\u5B9A", "lesson-note"));
      for (const round of rounds.length ? rounds : item.rounds) renderRound(article, round);
    }
    const nav = el("div", void 0, "account-controls");
    panel2.append(nav);
    const prev = btn(nav, "\u4E0A\u4E00\u9801", () => {
      page--;
      history();
    });
    prev.disabled = page === 0;
    nav.append(el("span", `${page + 1} / ${Math.max(1, Math.ceil(data.total / 10))} \u9801`));
    const next = btn(nav, "\u4E0B\u4E00\u9801", () => {
      page++;
      history();
    });
    next.disabled = (page + 1) * 10 >= data.total;
  }
  Chat.configure(async () => {
    if (state.development) return { development: true };
    if (!client || !currentUser) return null;
    const { data } = await client.auth.getSession();
    return data.session ? { token: data.session.access_token } : null;
  });
  window.ZideCloud = {
    development(active) {
      if (active) {
        state = { status: "authenticated", development: true, nickname: "\u958B\u767C\u6E2C\u8A66\u73A9\u5BB6" };
        Chat.authenticate(true);
      } else {
        Chat.logout();
        state = { status: "signed_out", development: false, nickname: "" };
      }
    },
    connectGodot(fn) {
      callback2 = fn;
      emit2(state);
    },
    request(action, json) {
      let payload = {};
      try {
        payload = JSON.parse(json || "{}");
      } catch {
        notify("\u8CC7\u6599\u683C\u5F0F\u932F\u8AA4");
        return;
      }
      const handlers = { login, logout, save: () => save(payload), history, rename: () => nicknameDialog(true) };
      Promise.resolve(handlers[action]?.()).catch(() => notify("\u670D\u52D9\u66AB\u6642\u7121\u6CD5\u9023\u7DDA\u3002\u64CD\u4F5C\u5C1A\u672A\u78BA\u8A8D\u5B8C\u6210\u3002"));
    }
  };
  async function initialize() {
    const url = new URL(location.href);
    const error3 = url.searchParams.get("error") || new URLSearchParams(location.hash.slice(1)).get("error");
    if (error3) {
      for (const k of ["error", "error_code", "error_description"]) url.searchParams.delete(k);
      url.hash = "";
      window.history.replaceState({}, "", url);
      state = { status: "error", message: "Google \u767B\u5165\u5DF2\u53D6\u6D88\u6216\u672A\u7372\u6388\u6B0A\u3002\u8ACB\u91CD\u65B0\u9078\u64C7\u767B\u5165\u3002" };
    }
    if (!cfg.supabaseUrl || !cfg.publishableKey) return;
    if (signedOutRequested) {
      localStorage.removeItem("zide-auth-v1");
      localStorage.removeItem("zide-auth-v1-code-verifier");
    }
    client = createClient(cfg.supabaseUrl, cfg.publishableKey, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storageKey: "zide-auth-v1" } });
    client.auth.onAuthStateChange((event, session) => {
      const sequence = ++authSequence;
      setTimeout(() => {
        if (sequence !== authSequence) return;
        if (signedOutRequested && session) {
          localStorage.removeItem("zide-auth-v1");
          return;
        }
        if (!session) {
          lastUserId = null;
          clearPrivateState();
          if (error3) emit2({ status: "error", message: "Google \u767B\u5165\u5DF2\u53D6\u6D88\u6216\u672A\u7372\u6388\u6B0A\u3002\u8ACB\u91CD\u65B0\u9078\u64C7\u767B\u5165\u3002" }, true);
          return;
        }
        if (event === "TOKEN_REFRESHED" && currentUser?.id === session.user.id) return;
        loadProfile(session.user, sequence).catch(() => notify("\u73A9\u5BB6\u8CC7\u6599\u7121\u6CD5\u8B80\u53D6\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165\u3002"));
      }, 0);
    });
    const { error: sessionError } = await client.auth.getSession();
    if (sessionError) notify("\u767B\u5165\u72C0\u614B\u7121\u6CD5\u9084\u539F\u3002\u8ACB\u91CD\u65B0\u4F7F\u7528 Google \u5E33\u865F\u767B\u5165\u3002");
    if (url.searchParams.has("code")) {
      url.searchParams.delete("code");
      window.history.replaceState({}, "", url);
    }
  }
  initialize().catch(() => notify("\u767B\u5165\u521D\u59CB\u5316\u5931\u6557\uFF0C\u8ACB\u6AA2\u67E5\u516C\u958B\u8A2D\u5B9A\u3002"));
})();
