const optionSelector = document.getElementById('option-selector');

// Load the saved option
chrome.storage.local.get(['selectedOption'], (result) => {
    if (result.selectedOption) {
        optionSelector.value = result.selectedOption;
    }
});

// Save the option when it changes
optionSelector.addEventListener('change', () => {
    chrome.storage.local.set({ selectedOption: optionSelector.value });
});