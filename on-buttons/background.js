// A simple function to send the selected option to all tabs
function sendOptionToTabs(option) {
    chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, {
                action: "updateOption",
                option: option
            }).catch(error => {
                // Handle cases where the content script is not running on a tab
                // For example, on a 'chrome://' URL
                if (error.message !== "Could not establish connection. Receiving end does not exist.") {
                    console.error(error);
                }
            });
        });
    });
}

// Listen for when the extension is installed or updated, and set a default option
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({ selectedOption: '0' });
    sendOptionToTabs('0');
});

// Listen for messages from the popup (popup.js)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "saveOption") {
        chrome.storage.local.set({ selectedOption: request.option });
        // Immediately send the new option to all tabs
        sendOptionToTabs(request.option);
        // Send a response back to the popup, if needed
        sendResponse({ status: "Option saved and sent to tabs" });
    }
});

// Re-send the option to a newly loaded tab
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete') {
        chrome.storage.local.get(['selectedOption'], (result) => {
            if (result.selectedOption) {
                chrome.tabs.sendMessage(tabId, {
                    action: "updateOption",
                    option: result.selectedOption
                }).catch(error => {
                    if (error.message !== "Could not establish connection. Receiving end does not exist.") {
                        console.error(error);
                    }
                });
            }
        });
    }
});