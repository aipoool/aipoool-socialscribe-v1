/*global chrome*/
/** In future scopes , we shall have a look at this  */

let processButton;
let processParent;
let textForm; 
let link = document.createElement("link");
link.setAttribute("rel", "stylesheet");
link.setAttribute("href", chrome.runtime.getURL("styles.css"));
document.head.appendChild(link);


let loading = false; 

document.addEventListener("focusin" , function(event) {
    textForm = event.target.closest(".comments-comment-texteditor");
}); 

window.onload = function() {
    let buttonNames = ["🤝 Engage", "🤗 Support", "😂 Joke", "💡 Idea", "❓ Questions"];
    buttonNames.forEach(function(buttonName) {
        let button = document.createElement("button");
        button.classList.add("rounded-button");
        button.innerText = buttonName;

        document.body.appendChild(button);

        button.addEventListener("click", function(event) {
            // You need to implement the processButtonClicked function
            processButtonClicked(event, "engage");
        });
    });
};

/**Here you add the functionality of button clicking **/
function processButtonClicked(event, buttonType) {
    if (loading) {
        console.log('already loading');
        return;
    }

    document.querySelectorAll(".rounded-button").forEach(function(button) {
        button.setAttribute("disabled", true);
        button.classList.add("disabled");
    });

    event.currentTarget.classList.add("loading-animation");

    const parent = event.currentTarget.closest(".feed-shared-update-v2");
    const elements = parent.getElementsByClassName("feed-shared-update-v2__description-wrapper")
    let text = elements[0].innerText;
    const textWithoutSeeMore = text.replace(/…see more/g, "");
    /**You'll have to open the post before using the extension !! */

    loading = true
    processButton = event.currentTarget
    processParent = window; // processParent shall be the popup.js or popup.html here 

    chrome.runtime.sendMessage({
        type: "generate-comment",
        buttonType: buttonType,
        event: event,
        parentForm: window,
        text: textWithoutSeeMore,
    });
}

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    switch (request.type) {
        case "generate-comment-response":
            loading = false;
            processButton.classList.remove("loading-animation");

            document.querySelectorAll(".rounded-button").forEach(function(button) {
                button.removeAttribute("disabled");
                button.classList.remove("disabled");
            });

            if (request.error) {
                console.error(request.error);
                return
            }

            emulateWriting(textForm, request.comment);
            break;
        default:
            console.log('unknown request type', request.type);
    }
});


// For this function , the parentElement = = event.target.closest(".comments-comment-texteditor");
function emulateWriting(parentElement, text) {
    let input = parentElement.querySelector(".ql-editor.ql-blank p");
    let i = 0;
    let interval = setInterval(() => {
        if (i < text.length) {
            input.innerText += text[i];
            i++;
            for (let j = 0; j < 10; j++) {
                if (i < text.length) {
                    input.innerText += text[i];
                    i++;
                }
            }
        } else {
            clearInterval(interval);
            input.parentElement.classList.remove("ql-blank");
        }
    }, 10);
}
