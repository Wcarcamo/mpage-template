import { readJsonFile } from "./readJsonFile.js";

export async function callCCLScript(programName, parameters, callback) {
  try {
    // Local Development: XMLCclRequest not accessible
    if (typeof XMLCclRequest === 'undefined') {
      try {
        // Attempt to load local JSON data from file
        const jsonFile = "./json/" + programName + ".json";
        const jsonData = await readJsonFile(jsonFile);
        callback(null, jsonData);
      } catch (error) {
        console.error('Error in local development:', error.message);
        callback(new Error("Local JSON data file not found"));
      }
    // Deployed Environment: For either PROD or non-prod
    } else {
      var cclRequest = new XMLCclRequest();
      cclRequest.open('GET', programName, true);

      cclRequest.onreadystatechange = function () {
        try {
          if (cclRequest.readyState === 4) {
            if (cclRequest.status === 200) {
              var response = cclRequest.responseText;
              try {
                var result = JSON.parse(response); // Assuming JSON response
                callback(null, result);
              } catch (parseError) {
                console.error('Error parsing CCL response:', parseError);
                callback(new Error('Failed to parse CCL response: ' + parseError.message));
              }
            } else {
              var errorMsg = 'CCL program error: ';
              if (cclRequest.status === 404) {
                errorMsg += `Program ${programName} not found.`;
              } else {
                errorMsg += `Status ${cclRequest.status}.`;
              }
              console.error(errorMsg);
              callback(new Error(errorMsg));
            }
          }
        } catch (stateError) {
          console.error('Error in onreadystatechange:', stateError);
          callback(new Error('Request processing error: ' + stateError.message));
        }
      };

      cclRequest.onerror = function () {
        var errorMsg = 'Network error occurred while calling CCL program: ' + programName;
        console.error(errorMsg);
        callback(new Error(errorMsg));
      };

      var paramString = parameters.join(',');
      cclRequest.send(paramString);
    }
  } catch (initError) {
    console.error('Error initializing XMLCclRequest:', initError);
    callback(new Error('Failed to initialize CCL request: ' + initError.message));
  }
}
