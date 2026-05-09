"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dereference = void 0;
const json_schema_ref_parser_1 = require("@apidevtools/json-schema-ref-parser");
const lodash_1 = require("lodash");
const utils_1 = require("./utils");
// JSON Schema 2019-09 allows annotation siblings next to `$ref`. When such
// siblings are present, json-schema-ref-parser produces a fresh merged object
// for the `$ref`, which breaks the referential equality the parser relies on
// to emit a named reference instead of inlining the target type. By wrapping
// the `$ref` in a single-member `allOf` before dereferencing, the dereferenced
// pointer keeps its identity and the annotations remain on the wrapper, where
// they can attach as a property-level JSDoc comment.
// @see https://github.com/bcherny/json-schema-to-typescript/issues/363
const ANNOTATION_KEYS = new Set([
    'title',
    'description',
    'default',
    'examples',
    'readOnly',
    'writeOnly',
    'deprecated',
    '$comment',
]);
function liftAnnotationSiblingsOfRef(schema, processed = new WeakSet()) {
    if (Array.isArray(schema)) {
        for (const item of schema) {
            liftAnnotationSiblingsOfRef(item, processed);
        }
        return;
    }
    if (!(0, lodash_1.isPlainObject)(schema)) {
        return;
    }
    const obj = schema;
    if (processed.has(obj)) {
        return;
    }
    processed.add(obj);
    if (typeof obj.$ref === 'string') {
        const siblingKeys = Object.keys(obj).filter(k => k !== '$ref');
        if (siblingKeys.length > 0 && siblingKeys.every(k => ANNOTATION_KEYS.has(k))) {
            const $ref = obj.$ref;
            delete obj.$ref;
            obj.allOf = [{ $ref }];
        }
    }
    for (const key of Object.keys(obj)) {
        liftAnnotationSiblingsOfRef(obj[key], processed);
    }
}
// json-schema-ref-parser parses external files via pluggable parsers. Wrap
// the JSON and YAML parsers so the lift transform also applies to schemas
// loaded from disk or HTTP — without it, sibling-annotated $refs in external
// files would still be merged.
function makeLiftingParser(basePlugin) {
    return Object.assign(Object.assign({}, basePlugin), { order: typeof basePlugin.order === 'number' ? basePlugin.order - 1 : 50, parse(file) {
            return __awaiter(this, void 0, void 0, function* () {
                const data = yield basePlugin.parse.call(this, file);
                if (data && typeof data === 'object') {
                    liftAnnotationSiblingsOfRef(data);
                }
                return data;
            });
        } });
}
function dereference(schema_1, _a) {
    return __awaiter(this, arguments, void 0, function* (schema, { cwd, $refOptions }) {
        (0, utils_1.log)('green', 'dereferencer', 'Dereferencing input schema:', cwd, schema);
        liftAnnotationSiblingsOfRef(schema);
        const parser = new json_schema_ref_parser_1.$RefParser();
        const dereferencedPaths = new WeakMap();
        const { default: jsonParser } = yield Promise.resolve().then(() => __importStar(require('@apidevtools/json-schema-ref-parser/dist/lib/parsers/json.js')));
        const { default: yamlParser } = yield Promise.resolve().then(() => __importStar(require('@apidevtools/json-schema-ref-parser/dist/lib/parsers/yaml.js')));
        const dereferencedSchema = (yield parser.dereference(cwd, schema, Object.assign(Object.assign({}, $refOptions), { parse: Object.assign(Object.assign({}, $refOptions.parse), { json: makeLiftingParser(jsonParser), yaml: makeLiftingParser(yamlParser) }), dereference: Object.assign(Object.assign({}, $refOptions.dereference), { onDereference($ref, schema) {
                    dereferencedPaths.set(schema, $ref);
                } }) }))); // TODO: fix types
        return { dereferencedPaths, dereferencedSchema };
    });
}
exports.dereference = dereference;
//# sourceMappingURL=resolver.js.map