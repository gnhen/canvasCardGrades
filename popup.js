document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const domainInput = document.getElementById('domain');
    const hoverInput = document.getElementById('hoverOnly');
    const transparencyInput = document.getElementById('transparency');
    const transpValDisplay = document.getElementById('transp-val');
    const bgColorInput = document.getElementById('bgColor');
    const textColorInput = document.getElementById('textColor');
    const saveBtn = document.getElementById('saveBtn');
    const statusText = document.getElementById('status');

    // Update the slider number in real-time
    transparencyInput.addEventListener('input', () => {
        transpValDisplay.textContent = transparencyInput.value;
    });

    // Load existing settings when popup opens
    chrome.storage.sync.get({
        domain: '',
        hoverOnly: false,
        transparency: 10,
        bgColor: '#ffffff',
        textColor: '#2d3b45'
    }, (items) => {
        domainInput.value = items.domain;
        hoverInput.checked = items.hoverOnly;
        transparencyInput.value = items.transparency;
        transpValDisplay.textContent = items.transparency;
        bgColorInput.value = items.bgColor;
        textColorInput.value = items.textColor;
    });

    // Save settings when button is clicked
    saveBtn.addEventListener('click', () => {
        chrome.storage.sync.set({
            domain: domainInput.value.trim(),
            hoverOnly: hoverInput.checked,
            transparency: parseInt(transparencyInput.value, 10),
            bgColor: bgColorInput.value,
            textColor: textColorInput.value
        }, () => {
            // Show a temporary "Saved!" message
            statusText.style.display = 'block';
            setTimeout(() => { statusText.style.display = 'none'; }, 2000);
        });
    });
});