# Background

I help build web applications at work. 
I focus on the back-end side of the application using a proprietary version of SQL (Cerner Command Language: CCL) to fetch data from a database and package it as JSON for our front-end developers to use. 

I've wanted to learn more about front-end development and practice building some tools that I can use to build these web applications myself using #nobuild principles.

> 📝 **NOTE**
>
> I'm not using "web applications" in the traditional form. The application in this repository is meant for deployments in [Oracle Health EHR (Electronic Health Record)](https://www.oracle.com/health/).
>
> These applications are also referred to as **Mpages**.

This repository does not include information about how I develop my back-end CCL programs.

# Utility Scripts

## Call CCL Programs

Calls to back-end CCL programs are valid only when the Mpage is deployed in the EHR environment.
Oracle Health provides a dedicated method for calling them using `XMLCclRequest`.

[callCCLScript.js](/util/callCCLScript.js) is a wrapper function to help me remember how to use it
and provide error logging during calls to CCL scripts.

## JSON Schema Validation

I needed a way to validate on the front-end whether the JSON data received from the back-end matches the specifications that I publish for my CCL programs. 

This would help flag if there is a mismatch between what the front-end expects and what it receives.

I heard about [JSON Schema](https://json-schema.org/) a long time ago and wanted to incorporate its philosophy into this project. I created the [JsonValidator](/util/JsonValidator.js) class that I could reuse for each call to a CCL program.

```javascript
import { JsonValidator } from "./util/JsonValidator.js";
import { defaultSchema } from "./schema/default.js";

// Create validator
const validator = new JsonValidator(defaultSchema);

// Test valid data
const validData = {
  id: 123,
  name: "John Doe",
  email: "john@example.com",
  status: "active",
};
console.log(validator.validate(validData));
/* 
    Output: { valid: true, errors: null } 
*/

// Test invalid data
const invalidData = {
  id: "123", // Wrong type
  name: "John Doe",
  email: "invalid", // Invalid email
  status: "pending", // Invalid enum
  extra: "unexpected", // Unexpected property
};
console.log(validator.validate(invalidData));
/* 
    Output: {
      valid: false,
      errors: [
        "root.id: Expected number, got string",
        "root.email: Invalid email format",
        "root.status: Value must be one of [active, inactive], got pending",
        "root.extra: Unexpected property"
      ]
    }
*/
```


## Read JSON from File

For development I also wanted to be able to test validation by reading sample JSON data from a file, since I can't [call CCL programs](#call-ccl-programs) outside the EHR.

[readJsonFile](/util/readJsonFile.js) serves this function. 
Below is an example combined with `JsonValidator`.

```javascript
import { JsonValidator } from "./util/jsonValidator.js";
import { ccl } from "./schema/ccl.js";
import { readJsonFile } from "./util/readJsonFile.js";

// Test with sample JSON data in a file
async function validateJsonFromFile(filePath) {
  const jsonData = await readJsonFile(filePath);
  const validator = new JsonValidator(ccl);
  console.log(validator.validate(jsonData));
}
validateJsonFromFile("data/test.json");
```