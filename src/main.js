import { JsonValidator } from "../util/JsonValidator.js";
import { ccl } from "../schema/ccl.js";
import { readJsonFile } from "../util/readJsonFile.js";


// Function to update DOM based on CCL response
function updateDOM(data) {
    try {
        const element = document.querySelector('#cclUpdate');
        element.textContent = data.DATA[0].NAME
    } catch (error) {
        console.error('Error updating DOM:', error);
        // Optionally display a user-friendly message in the UI
        alert('Failed to DOM. Please try again later.');
    }
}

// Get CCL Data
async function fetchAndUpdateCCLData() {
    // Flag for local development
    const localDev = true

    if(localDev) {
        try {
            const jsonData = await readJsonFile("../data/test.json");
            const validator = new JsonValidator(ccl);
            console.log(validator.validate(jsonData));
            updateDOM(jsonData);
        } catch (error) {
            console.error('Error in local development:', error);
            alert("Could not locally read test.json file");
        }
    } else {
        const programName = '1_YOUR_CCL_PROGRAM'; // Replace with your CCL program name
        const parameters = ['MINE', 'PATIENT_ID', 'ENCOUNTER_ID']; // Adjust parameters
    
        callCCLScript(programName, parameters, function(error, result) {
            if (error) {
                console.error('CCL call failed:', error.message);
                // Optionally display error in UI
                alert('Failed to fetch data: ' + error.lastError);
                return;
            }
            // Assuming result is an object like { section1: "Data 1", section2: "Data 2", ... }
            updateDOM(result);
        });
    }
}

// Add event listener for the button with id="cclButton"
document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("cclButton");
    if (button) {
        button.addEventListener("click", async () => {
            try {
                await fetchAndUpdateCCLData();
            } catch (error) {
                console.error('Error in button click handler:', error);
                alert('An error occurred while fetching data. Please try again.');
            }
        });
    } else {
        console.error('Button with id="cclButton" not found in the DOM');
    }
});