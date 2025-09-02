export const ccl = {
    type: "object",
    properties: {
        META: {
            type: "object",
            properties: {
                CODE: { type: "number" },
                MSG: { type: "string" },
                PRG: { type: "string" },
                DATE: { type: "date" },
                UID: { type: "number" },
                NAME: { type: "string" },
                POSITION: { type: "string" },
                PARAMETERS: { type: "string" }
            }
        },
        DATA: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    NAME: { type: "string" },
                    CREATE_DT: { type: "date" },
                    NUM: { type: "number" }
                }
            }
        }
    },
    required: ["META", "DATA"],
    additionalProperties: false,
}