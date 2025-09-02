export class JsonValidator {
  constructor(schema) {
    this.schema = schema; // Store the schema
    this.errors = []; // Track validation errors
  }

  // Main validation method
  validate(data) {
    this.errors = []; // Reset errors
    const isValid = this.validateObject(data, this.schema, "root");
    return {
      valid: isValid,
      errors: this.errors.length ? this.errors : null,
    };
  }

  // Validate an object against a schema
  validateObject(data, schema, path) {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      this.errors.push(`${path}: Expected object, got ${typeof data}`);
      return false;
    }

    let valid = true;

    // Check required fields
    if (schema.required) {
      for (const field of schema.required) {
        if (!(field in data)) {
          this.errors.push(`${path}.${field}: Required field missing`);
          valid = false;
        }
      }
    }

    // Validate properties
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        const currentPath = `${path}.${key}`;
        if (key in data) {
          if (!this.validateProperty(data[key], propSchema, currentPath)) {
            valid = false;
          }
        }
      }
    }

    // Check for additional properties
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(data)) {
        if (!schema.properties || !(key in schema.properties)) {
          this.errors.push(`${path}.${key}: Unexpected property`);
          valid = false;
        }
      }
    }

    return valid;
  }

  // Validate a single property
  validateProperty(value, schema, path) {
    let valid = true;

    // Check type
    if (schema.type) {
      if (schema.type === "array" && !Array.isArray(value)) {
        this.errors.push(`${path}: Expected array, got ${typeof value}`);
        valid = false;
      } else if (schema.type === "date") {
        // Validate date as ISO string (YYYY-MM-DDTHH:MM:SS)
        if (typeof value !== "string") {
          this.errors.push(`${path}: Expected string for date, got ${typeof value}`);
          valid = false;
        } else {
          // Regular expression for YYYY-MM-DDTHH:MM:SS
          const dateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
          if (!dateRegex.test(value)) {
            this.errors.push(
              `${path}: Expected date in format YYYY-MM-DDTHH:MM:SS, got ${value}`,
            );
            valid = false;
          } else {
            // Verify it's a valid date
            const parsedDate = Date.parse(value);
            if (isNaN(parsedDate)) {
              this.errors.push(`${path}: Invalid date value, got ${value}`);
              valid = false;
            }
          }
        }
      } else if (schema.type !== "array" && typeof value !== schema.type) {
        this.errors.push(`${path}: Expected ${schema.type}, got ${typeof value}`);
        valid = false;
      }
    }

    // Check enum values
    if (schema.enum && !schema.enum.includes(value)) {
      this.errors.push(
        `${path}: Value must be one of [${schema.enum.join(", ")}], got ${value}`,
      );
      valid = false;
    }

    // Validate nested objects
    if (schema.type === "object" && schema.properties) {
      if (!this.validateObject(value, schema, path)) {
        valid = false;
      }
    }

    // Validate arrays
    if (schema.type === "array" && schema.items) {
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (!this.validateProperty(item, schema.items, `${path}[${index}]`)) {
            valid = false;
          }
        });
      }
    }

    // Run custom validation
    if (schema.validate) {
      const customError = schema.validate(value, path);
      if (customError) {
        this.errors.push(`${path}: ${customError}`);
        valid = false;
      }
    }

    return valid;
  }
}