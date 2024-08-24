/*global chrome*/

/**NEED TO STORE THIS IN MONGODB  */

let freeButtonCounts;
//let upCount;
let buttonClickCount;  
var parent , elements , text, textFiltered;
let processButton;
let processParent;
let userId;
let upCount;
let site;
let counterDisplay;
let paymentLink;
let loginLink;
var userProfData, userProfJwtToken;
let classListContainer , targetClosest;
let toolbarObserver;
let toolbarEl;
let link = document.createElement("link");

link.setAttribute("rel", "stylesheet");
link.setAttribute("href", chrome.runtime.getURL("styles.css"));
document.head.appendChild(link);

let loading = false; // You are checking if the process is loading or not

// /path/to/content.js

function showModal(message) {
    // Define the HTML structure for the modal
    const modalHTML = `
        <div id="custom-modal" class="modal">
            <div class="modal-content">
                <span class="close">&times;</span>
                <p id="modal-message">${message}</p>
                <button id="modal-ok" class="rounded-button">OK</button>
            </div>
        </div>
    `;

    // Define the CSS for the modal
    const modalCSS = `
        /* Modal Overlay */
        .modal {
            display: none; /* Hidden by default */
            position: fixed; /* Stay in place */
            z-index: 1000; /* Sit on top */
            left: 0;
            top: 0;
            width: 100%; /* Full width */
            height: 100%; /* Full height */
            overflow: auto; /* Enable scroll if needed */
            background-color: rgba(0,0,0,0.6); /* Black w/ increased opacity */
            animation: fadeIn 0.5s ease-in-out; /* Smooth fade in */
        }

        /* Fade-in animation */
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        /* Modal Content */
        .modal-content {
            background-color: #fff; /* White background */
            margin: 10% auto; /* 10% from the top and centered */
            padding: 30px 20px; /* Adjusted padding for better spacing */
            border-radius: 12px; /* Rounded corners for a modern look */
            width: 60%; /* Adjusted width for better responsiveness */
            max-width: 600px; /* Maximum width */
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2); /* Soft shadow effect */
            animation: slideIn 0.4s ease-out; /* Smooth slide in */
        }

        /* Slide-in animation */
        @keyframes slideIn {
            from { transform: translateY(-20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }

        /* Close Button */
        .close {
            color: #aaa;
            float: right;
            font-size: 28px;
            font-weight: bold;
            cursor: pointer;
            transition: color 0.2s ease-in-out; /* Smooth color transition */
        }

        .close:hover {
            color: #537bda; /* Matching color with extension button */
        }

        /* OK Button (matches extension button styling) */
        #modal-ok {
            cursor: pointer;
            color: #537bda;
            border: 1.5px solid #537bda;
            background: transparent;
            margin-top: 20px;
            padding: 8px 16px; /* Adjusted padding */
            border-radius: 9999px;
            font-size: 13px;
            font-weight: 700;
            font-family: Roboto, sans-serif;
            text-align: center; /* Ensures text is centered */
            display: block; /* Ensures the button takes up block space */
            width: 100px; /* Set a fixed width to match the previous button width */
            margin-left: auto;
            margin-right: auto; /* Center the button horizontally */
            transition: all 0.3s ease; /* Smooth transition */
        }

        #modal-ok:hover {
            background-color: #537bda;
            color: #ffffff; /* White text on hover */
            transform: scale(1.05); /* Slight scaling effect on hover */
        }

        /* Modal message text */
        #modal-message {
            font-family: Roboto, sans-serif;
            font-size: 16px; /* Increased font size for better readability */
            color: #333; /* Dark gray color for the text */
            margin-bottom: 20px; /* Spacing between text and button */
            text-align: center; /* Centered text */
        }
    `;

    // Append the modal HTML to the body
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);

    // Append the modal CSS to the head
    const style = document.createElement('style');
    style.innerHTML = modalCSS;
    document.head.appendChild(style);

    // Display the modal
    const modal = document.getElementById("custom-modal");
    const closeBtn = modal.querySelector(".close");
    const okBtn = modal.querySelector("#modal-ok");

    modal.style.display = "block";

    closeBtn.onclick = function() {
        modal.style.display = "none";
        document.body.removeChild(modalContainer);
        document.head.removeChild(style);
    };

    okBtn.onclick = function() {
        modal.style.display = "none";
        document.body.removeChild(modalContainer);
        document.head.removeChild(style);
    };

    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = "none";
            document.body.removeChild(modalContainer);
            document.head.removeChild(style);
        }
    };
}




function checkSiteAndNotify() {
    const url = window.location.href;
    
    if (url.includes("linkedin.com")) {
      site = 'LinkedIn';
      classListContainer = 'ql-editor';
      targetClosest = '.comments-comment-texteditor';

    } else if (url.includes("x.com")) {
      site = 'Twitter';
      classListContainer = 'public-DraftEditor-content';
      targetClosest = '.css-175oi2r.r-18u37iz.r-184en5c';
    }
  
    if (site) {
      // Notify your extension that it's opened in LinkedIn or Twitter
      // This could be a message sent to the background script or any other part of your extension
      console.log(`The extension is opened in ${site}.`);
      // Example: Sending a message to the background script
      chrome.runtime.sendMessage({ openedIn: site });
    } else {
      console.log('The extension is not opened in LinkedIn or Twitter.');
    }
  }
  
  // Call this function when your extension is loaded or activated
  checkSiteAndNotify();
  

chrome.storage.sync.get(["userInfoContent"]).then((res) => {
    // console.log("Received the userdata at the content.js page : " , res);
    
    userProfData = res.userInfoContent?.info; 
    userProfJwtToken = res.userInfoContent?.jwtToken;

    userId = userProfData.id;

    (async () => {
        await chrome.runtime.sendMessage({
            type: "get-button-count",
            id: userId,
            jwtToken: userProfJwtToken,
        },function(response){
            console.log("Count:: ", response.count);
        });
        // do something with response here, not outside the function
        //console.log("Count:: ", response.count);
      })();


})


/** CODE FOR X  */

document.addEventListener("focusin", function(event) {
    if (event.target.classList.contains(classListContainer)) {
        const parentForm = event.target.closest(targetClosest);

        // console.log(parentForm);

        if (parentForm && !parentForm.classList.contains("buttons-appended")) {
            parentForm.classList.add("buttons-appended");

            // Get the button counts
            (async () => {
                await chrome.runtime.sendMessage({
                    type: "get-button-count",
                    id: userId,
                    jwtToken: userProfJwtToken,
                }, function(response) {
                    console.log("Count:: ", response.count);
                });
            })();

            let buttonContainer = document.createElement("div");
            buttonContainer.className = "SOCIALSCRIBE_BUTTONS";

            let buttonArray = ["👍", "👎", "🤝 Engage", "🤗 Support", "😂 Joke", "💡 Idea", "❓ Question"];
            let buttonAttributes = ["Positive", "Negative", "Engaging", "Supportive", "Joking", "Idealistic", "Questioning"];

            let buttonMap = {};

            for (let i = 0; i < buttonArray.length; i++) {
                buttonMap[buttonArray[i]] = buttonAttributes[i];
            }

            buttonArray.forEach(function(buttonName) {
                let button = document.createElement("button");
                button.classList.add("rounded-button");
                button.innerText = buttonName;
                console.log(buttonMap[buttonName]);

                buttonContainer.appendChild(button);

                button.addEventListener("click", function(event) {
                    processButtonClicked(event, buttonMap[buttonName], parentForm);
                    //console.log(`${buttonMap[buttonName]} is pressed`)
                });
            });
            loginLink = document.createElement("a");
            loginLink.href = "https://socialscribe-aipoool.onrender.com/login"; 
            loginLink.innerText = 'Login to SocialScribe';
            // Apply inline styles to the counter display
            loginLink.style.display = 'inline-block';
            loginLink.style.marginLeft = '10px';
            loginLink.style.padding = '3px 8px';
            loginLink.style.borderRadius = '9999px';
            loginLink.style.fontSize = '10px';
            loginLink.style.fontWeight = '700';
            loginLink.style.fontFamily = '\'Roboto\', sans-serif';
            loginLink.style.color = '#ffffff';
            loginLink.style.backgroundColor = '#537bda';
            loginLink.style.border = '1px solid #ffffff';
            loginLink.style.boxShadow = '0 0 5px rgba(255, 255, 255, 0.5)';

            if (userProfJwtToken) {
                if (!counterDisplay) {
                    // Add a counter display
                    counterDisplay = document.createElement("p");
                    counterDisplay.id = 'buttonClickCounter';
                    // Apply inline styles to the counter display
                    counterDisplay.style.display = 'inline-block';
                    counterDisplay.style.marginLeft = '5px';
                    counterDisplay.style.padding = '3px 8px';
                    counterDisplay.style.borderRadius = '9999px';
                    counterDisplay.style.fontSize = '10px';
                    counterDisplay.style.fontWeight = '700';
                    counterDisplay.style.fontFamily = '\'Roboto\', sans-serif';
                    counterDisplay.style.color = '#ffffff';
                    counterDisplay.style.backgroundColor = '#537bda';                    
                    counterDisplay.style.border = '1px solid #ffffff';
                    counterDisplay.style.boxShadow = '0 0 5px rgba(255, 255, 255, 0.5)';
                }

                counterDisplay.innerText = `${buttonClickCount ? buttonClickCount : 0}/${freeButtonCounts ? freeButtonCounts : 10} replies`;
                buttonContainer.appendChild(counterDisplay);

                if (!paymentLink) {
                    // Add a link to your payment page
                    paymentLink = document.createElement("a");
                    paymentLink.href = 'https://socialscribe.aipoool.com/get-more/'; // Replace with your payment page URL
                    paymentLink.innerText = 'Get more replies';
                    // Apply inline styles to the counter display
                    paymentLink.style.display = 'inline-block';
                    paymentLink.style.marginLeft = '5px';
                    paymentLink.style.padding = '3px 8px';
                    paymentLink.style.borderRadius = '9999px';
                    paymentLink.style.fontSize = '10px';
                    paymentLink.style.fontWeight = '700';
                    paymentLink.style.fontFamily = '\'Roboto\', sans-serif';
                    paymentLink.style.color = '#ffffff';
                    paymentLink.style.backgroundColor = '#537bda';
                    paymentLink.style.border = '1px solid #ffffff';
                    paymentLink.style.boxShadow = '0 0 5px rgba(255, 255, 255, 0.5)';
                }

                buttonContainer.appendChild(paymentLink);
            }
            else {

                // loginLink = document.createElement("a");
                // loginLink.href = "https://socialscribe-aipoool.onrender.com/login"; 
                // loginLink.innerText = 'Login to SocialScribe';
                // // Apply inline styles to the counter display
                // loginLink.style.display = 'inline-block';
                // loginLink.style.marginLeft = '10px';
                // loginLink.style.padding = '3px 8px';
                // loginLink.style.borderRadius = '9999px';
                // loginLink.style.fontSize = '10px';
                // loginLink.style.fontWeight = '700';
                // loginLink.style.fontFamily = '\'Roboto\', sans-serif';
                // loginLink.style.color = '#ffffff';
                // loginLink.style.backgroundColor = '#537bda';
                // loginLink.style.border = '1px solid #ffffff';
                // loginLink.style.boxShadow = '0 0 5px rgba(255, 255, 255, 0.5)';

                buttonContainer.appendChild(loginLink);
            }

            // Append the button container to the parent form
            var commentBoxForm;
            if(site === 'LinkedIn'){
                commentBoxForm = parentForm.closest(".comments-comment-box__form");
            }
            else if(site === 'Twitter'){
                //commentBoxForm = parentForm.closest('.css-175oi2r.r-ymttw5');
                commentBoxForm = parentForm.closest('.css-175oi2r.r-3pj75a');
                // console.log(commentBoxForm);
            }
            commentBoxForm.insertBefore(buttonContainer, parentForm.nextSibling);
        }
    }
});

async function processButtonClicked(event, buttonType, parentForm) {
    if (loading) {
        console.log('already loading');
        return;
    }

    // checking if the user has logged in or not 
    if(!userProfJwtToken){
        console.log("User not logged in");

        // Disable all buttons and show subscription message
        document.querySelectorAll(".rounded-button").forEach(function(button) {
            button.setAttribute("disabled", true);
            button.classList.add("disabled");

            button.addEventListener("click", function() {
                showModal("Please sign up to continue using our services.");
                document.appendChild(loginLink);
            }); 
        });
        
        showModal("Please sign up to continue using our services.");
        return;
    }

    // Checking if the count is valid or not 
    if(buttonClickCount >= freeButtonCounts) {
        // Disable all buttons and show subscription message
        document.querySelectorAll(".rounded-button").forEach(function(button) {
            button.setAttribute("disabled", true);
            button.classList.add("disabled");

            button.addEventListener("click", function() {
                showModal("Please subscribe to continue using our services.");
            }); 
        });
        paymentLink.innerText = 'Out of replies? Get more replies here..';
        showModal("Please subscribe to continue using our services.");
        
        return;
    }

    //buttonClickCount += 1;

    // set the buttonCount 
    (async () => {
        buttonClickCount += 1;
        console.log("After set: ", buttonClickCount);
        await chrome.runtime.sendMessage({
            type: "set-button-count",
            id: userId,
            count: buttonClickCount, 
            jwtToken: userProfJwtToken,
        }).then(response => {
            console.log("Count Updated:: ", response); 
                // upCount = buttonClickCount + 1;

        }).catch(error => {
            console.error("Error: ", error);
        });
        // do something with response here, not outside the function
        //console.log("Count:: ", response.count);
      })();

    
    // // upCount = buttonClickCount + 1;
    //let counterDisplay = document.getElementById('buttonClickCounter'); 
    if(counterDisplay){
        counterDisplay.innerText = `${buttonClickCount}/${freeButtonCounts} replies`; 
    }

    document.querySelectorAll(".rounded-button").forEach(function(button) {
        button.setAttribute("disabled", true);
        button.classList.add("disabled");
    });

    event.currentTarget.classList.add("loading-animation");

    if(site === 'LinkedIn'){
        parent = event.currentTarget.closest(".feed-shared-update-v2");
        elements = parent.getElementsByClassName("feed-shared-update-v2__description-wrapper")
        text = elements[0].innerText;
        textFiltered = text.replace(/…see more/g, "");
        /**You'll have to open the post before using the extension !! */
        // console.log(textFiltered);
    }
    else if(site === 'Twitter'){
        parent = event.currentTarget.closest(".css-175oi2r.r-18u37iz.r-1udh08x.r-i023vh.r-1qhn6m8.r-1ny4l3l");
        elements = event.currentTarget.parentElement.parentElement.parentElement.parentElement.parentElement.parentElement.parentElement.parentElement.children;
        text = elements[0].innerText?elements[0].innerText:elements[2].innerText;
        textFiltered = text.split("Post your reply")[0].trim(); 
    
        /**You'll have to open the post before using the extension !! */
        console.log(textFiltered);

    }
    else{console.log("Invalid site")}



    loading = true
    processButton = event.currentTarget
    processParent = parentForm

    console.log("Message sent with buttonType: ", buttonType); 
    
    (async () => {
        const response = chrome.runtime.sendMessage({
            type: "generate-comment",
            buttonType: buttonType,
            text: textFiltered,
            site: site,
            jwtToken: userProfJwtToken,
        },function(response){
            console.log("Response from the background.js: ", response);
        });
        // do something with response here, not outside the function
        console.log(response);
      })();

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

            // console.log("Comment received from API Call: ", request.comment); 

            emulateWriting(processParent, request.comment, site);
            break;
        case "get-button-count-response": 
            buttonClickCount = request.count;
            freeButtonCounts = request.totalCount;
            // console.log("Count received from API Call: ", request.count);
            // console.log("Total count received from API Call: " , request.totalCount);

            //let counterDisplay = document.getElementById('buttonClickCounter'); 
            if(counterDisplay){
                counterDisplay.innerText = `${buttonClickCount}/${freeButtonCounts} replies`; 
            }
            break;
        default:
            console.log('unknown request type', request.type);
    }
});

function emulateWriting(parentElement , text , site) {
    if(site === 'LinkedIn'){
        console.log(`Executing the ${site} block`);
        let input = parentElement.querySelector(".ql-editor p");

        // If ".ql-editor p" does not exist, check for ".ql-editor.ql-blank p"
        if (!input) {
            input = parentElement.querySelector(".ql-editor.ql-blank p");
        }
    
        // Check if the input exists and if the comment box is not empty
        if (input && input.innerText !== '') {
            // Clear the textbox if it's not empty
            input.innerText = '';
        }
    
        if (input) {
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
            }, 60);
        } else {
            console.log('No input element found');
        }

    }else if (site === 'Twitter'){
        console.log(`Executing the ${site} block`);
        const parentEle = document.querySelector('[data-text="true"]')?.parentElement;
        if (parentEle) {
          parentEle.innerHTML = `${text}`;
          parentEle.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
        }

    }
    else {
        console.log("Invalid site request!"); 
    }

}
