export declare const input: {
    title: string;
    type: string;
    properties: {
        correct: {
            $ref: string;
        };
        wrong: {
            description: string;
            $ref: string;
        };
    };
    additionalProperties: boolean;
    definitions: {
        color: {
            type: string;
            enum: string[];
        };
    };
};
