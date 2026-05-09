"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.input = void 0;
// @see https://github.com/bcherny/json-schema-to-typescript/issues/363
exports.input = {
    title: 'RefWithAnnotationSiblings',
    type: 'object',
    properties: {
        correct: {
            $ref: '#/definitions/color',
        },
        wrong: {
            description: 'should be referenced',
            $ref: '#/definitions/color',
        },
    },
    additionalProperties: false,
    definitions: {
        color: {
            type: 'string',
            enum: ['red', 'green', 'blue'],
        },
    },
};
//# sourceMappingURL=refWithAnnotationSiblings.js.map