export const defaultSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    name: { type: "string" },
    email: {
      type: "string",
      validate: (value) => {
        if (!/^\S+@\S+\.\S+$/.test(value)) {
          return "Invalid email format";
        }
        return null;
      },
    },
    status: { type: "string", enum: ["active", "inactive"] },
  },
  required: ["id", "name", "email"],
  additionalProperties: false,
};