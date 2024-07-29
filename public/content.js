/*global chrome*/

/**NEED TO STORE THIS IN MONGODB  */

let freeButtonCounts;
//let upCount;
let buttonClickCount;  
var parent , elements , text, textFiltered;
let processButton;
let processParent;
let userId;
let userToken;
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
                    <button id="modal-ok">OK</button>
                </div>
            </div>
        `;

        // Define the CSS for the modal
        const modalCSS = `
            .modal {
                display: none; /* Hidden by default */
                position: fixed; /* Stay in place */
                z-index: 1; /* Sit on top */
                left: 0;
                top: 0;
                width: 100%; /* Full width */
                height: 100%; /* Full height */
                overflow: auto; /* Enable scroll if needed */
                background-color: rgb(0,0,0); /* Fallback color */
                background-color: rgba(0,0,0,0.4); /* Black w/ opacity */
                animation: fadeIn 0.3s; /* Fade in animation */
            }

            @keyframes fadeIn {
                from {opacity: 0;}
                to {opacity: 1;}
            }

            .modal-content {
                background-color: #fefefe;
                margin: 15% auto; /* 15% from the top and centered */
                padding: 20px;
                border: 1px solid #888;
                width: 80%; /* Could be more or less, depending on screen size */
                animation: slideIn 0.3s; /* Slide in animation */
            }

            @keyframes slideIn {
                from {transform: translateY(-50px); opacity: 0;}
                to {transform: translateY(0); opacity: 1;}
            }

            .close {
                color: #aaa;
                float: right;
                font-size: 28px;
                font-weight: bold;
            }

            .close:hover,
            .close:focus {
                color: black;
                text-decoration: none;
                cursor: pointer;
            }

            #modal-ok {
                background-color: #4CAF50;
                color: white;
                padding: 10px 20px;
                border: none;
                cursor: pointer;
                margin-top: 20px;
            }

            #modal-ok:hover {
                background-color: #45a049;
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

    // /path/to/content.js
    // function showModal(message) {
    //     // Define the HTML structure for the modal
    //     const modalHTML = `
    //         <link href="https://fonts.googleapis.com/css?family=Source+Sans+Pro" rel="stylesheet">
    //         <div class="pen">
    //             <div class="controls">
    //                 <button class="modal-trigger">Open from here</button>
    //                 <button class="modal-trigger">Open from here</button>
    //                 <button class="modal-trigger">Open from here</button>
    //             </div>
    //             <div class="overlay cancel-modal"></div>
    //             <div class="modal-container cancel-modal">
    //                 <div class="modal">
    //                     <footer>
    //                         <button class="submit"></button>
    //                         <button class="cancel cancel-modal"></button>
    //                     </footer>
    //                 </div>
    //             </div>
    //         </div>
    //     `;

    //     // Define the CSS for the modal
    //     const modalCSS = `
    //         body {
    //             --pink: #ED2754;
    //             background: #111;
    //             color: #eee;
    //             font-family: 'Source Sans Pro', sans-serif;
    //             height: 100vh;
    //             padding: 0;
    //             margin: 0;
    //             display: flex;
    //             flex-direction: column;
    //         }

    //         button {
    //             outline: none;
    //             padding: 20px;
    //             -webkit-appearance: none;
    //             background: white;
    //             border: none;
    //         }

    //         .pen {
    //             flex: 1 1 100%;
    //         }

    //         .created-by {
    //             flex: 0 0 50px;
    //             color: #eee;
    //             text-decoration: none;
    //             display: flex;
    //             justify-content: flex-end;
    //             align-items: center;
    //             padding-right: 30px;
    //             border-top: 1px solid var(--pink);
    //         }

    //         .logo {
    //             margin-left: 10px;
    //         }

    //         .controls {
    //             display: flex;
    //             flex-direction: column;
    //             width: 200px;
    //             height: 100%;
    //             min-height: 400px;
    //             margin: 0 auto;
    //             justify-content: space-around;
    //         }

    //         .controls button {
    //             margin: 20px;
    //         }

    //         .modal-container {
    //             position: absolute;
    //             top: 0;
    //             right: 0;
    //             left: 0;
    //             bottom: 0;
    //             display: none;
    //             justify-content: center;
    //             align-items: center;
    //         }

    //         .overlay {
    //             display: none;
    //             position: absolute;
    //             top: 0;
    //             right: 0;
    //             left: 0;
    //             bottom: 0;
    //             background: rgba(0,0,0,0.6);
    //             opacity: 0;
    //             transform: translateZ(0);
    //         }

    //         .modal {
    //             background: #fff;
    //             border-radius: 10px;
    //             width: 300px;
    //             height: 250px;
    //             display: flex;
    //             align-items: flex-end;
    //         }

    //         .modal footer {
    //             width: 100%;
    //             display: flex;
    //             justify-content: flex-end;
    //         }

    //         .modal footer button {
    //             border: none;
    //             border-radius: 5px;
    //             padding: 25px 50px;
    //             margin: 0 10px 10px 0;
    //         }

    //         .submit {
    //             background: #8CDA26;
    //         }

    //         .cancel {
    //             background: #DA2632;
    //         }
    //     `;

    //     // Append the modal HTML to the body
    //     const modalContainer = document.createElement('div');
    //     modalContainer.innerHTML = modalHTML;
    //     document.body.appendChild(modalContainer);

    //     // Append the modal CSS to the head
    //     const style = document.createElement('style');
    //     style.innerHTML = modalCSS;
    //     document.head.appendChild(style);

    //     // JavaScript to handle the modal logic
    //     const script = document.createElement('script');
    //     script.innerHTML = `
    //         const { css, transform, chain, delay, tween, easing, parallel } = window.popmotion;
    //         const { interpolate } = transform;

    //         let trigger;
    //         let isClosing = false;

    //         // Select DOM
    //         const modalTriggersDom = document.querySelectorAll('.modal-trigger');
    //         const dimmer = document.querySelector('.overlay');
    //         const modalContainer = document.querySelector('.modal-container');
    //         const modal = document.querySelector('.modal');

    //         // Create CSS renderers
    //         const dimmerRenderer = css(dimmer);
    //         const modalContainerRenderer = css(modalContainer);
    //         const modalRenderer = css(modal);

    //         // Return the center x, y of a bounding box
    //         function findCenter({ top, left, height, width }) {
    //             return {
    //                 x: left + (width / 2),
    //                 y: top + (height / 2)
    //             };
    //         }

    //         /*
    //           Generate a function that will take a progress value (0 - 1)
    //           and use that to tween the modal from the source to the destination
    //           bounding boxes
    //         */
    //         const vRange = [0, 1];
    //         function generateModalTweener(sourceBBox, destinationBBox) {
    //             const sourceCenter = findCenter(sourceBBox);
    //             const destinationCenter = findCenter(destinationBBox);

    //             const toX = interpolate(vRange, [sourceCenter.x - destinationCenter.x, 0]);
    //             const toY = interpolate(vRange, [sourceCenter.y - destinationCenter.y, 0]);
    //             const toScaleX = interpolate(vRange, [sourceBBox.width / destinationBBox.width, 1]);
    //             const toScaleY = interpolate(vRange, [sourceBBox.height / destinationBBox.height, 1]);

    //             return (v) => modalRenderer.set({
    //                 opacity: v,
    //                 x: toX(v),
    //                 y: toY(v),
    //                 scaleX: toScaleX(v),
    //                 scaleY: toScaleY(v)
    //             });
    //         }

    //         function openModal(e) {
    //             if (e.target && e.target.classList.contains('modal-trigger')) {
    //                 trigger = e.target;

    //                 // Get bounding box of triggering element
    //                 const triggerBBox = trigger.getBoundingClientRect();

    //                 // Temporarily show modal container to measure modal
    //                 dimmerRenderer.set('display', 'block').render();
    //                 modalContainerRenderer.set('display', 'flex').render();
    //                 modalRenderer.set('opacity', 0).render();

    //                 // Get bounding box of final modal position
    //                 const modalBBox = modal.getBoundingClientRect();

    //                 // Get a function to tween the modal from the trigger
    //                 const modalTweener = generateModalTweener(triggerBBox, modalBBox);

    //                 // Fade in overlay
    //                 tween({
    //                     duration: 200,
    //                     onUpdate: (v) => dimmerRenderer.set('opacity', v)
    //                 }).start();

    //                 chain([
    //                     delay(75),
    //                     tween({
    //                         duration: 200,
    //                         ease: easing.easeOut,
    //                         onUpdate: modalTweener
    //                     })
    //                 ]).start();
    //             }
    //         }

    //         function closeComplete() {
    //             isClosing = false;
    //             dimmerRenderer.set('display', 'none').render();
    //             modalContainerRenderer.set('display', 'none').render();
    //             modalRenderer.set({
    //                 y: 0,
    //                 scaleX: 1,
    //                 scaleY: 1,
    //                 transformOrigin: '50% 50%'
    //             });
    //         }

    //         function cancelModal(e) {
    //             if (e.target && e.target.classList.contains('cancel-modal') && !isClosing) {
    //                 e.stopPropagation();
    //                 isClosing = true;

    //                 const triggerBBox = trigger.getBoundingClientRect();
    //                 const modalBBox = modal.getBoundingClientRect();

    //                 const modalTweener = generateModalTweener(triggerBBox, modalBBox);

    //                 parallel([
    //                     tween({
    //                         from: dimmerRenderer.get('opacity'),
    //                         to: 0,
    //                         onUpdate: (v) => dimmerRenderer.set('opacity', v)
    //                     }),
    //                     tween({
    //                         from: modalRenderer.get('opacity'),
    //                         to: 0,
    //                         duration: 250,
    //                         onUpdate: modalTweener,
    //                         onComplete: closeComplete
    //                     })
    //                 ]).start();
    //             }
    //         }

    //         function submitModal(e) {
    //             if (isClosing) return;
    //             e.stopPropagation();

    //             isClosing = true;

    //             const toScaleXIn = interpolate(vRange, [1, 1.2]);
    //             const toScaleYIn = interpolate(vRange, [1, 0.8]);

    //             const toScaleXOut = interpolate(vRange, [1.2, 0.5]);
    //             const toScaleYOut = interpolate(vRange, [0.8, 2]);

    //             chain([
    //                 tween({
    //                     onStart: () => modalRenderer.set('transform-origin', '50% 100%'),
    //                     duration: 200,
    //                     onUpdate: (v) => modalRenderer.set({
    //                         scaleX: toScaleXIn(v),
    //                         scaleY: toScaleYIn(v),
    //                         y: v * 100
    //                     })
    //                 }),
    //                 parallel([
    //                     tween({
    //                         from: dimmerRenderer.get('opacity'),
    //                         to: 0,
    //                         onUpdate: (v) => dimmerRenderer.set('opacity', v)
    //                     }),
    //                     tween({
    //                         onUpdate: (v) => modalRenderer.set({
    //                             opacity: 1 - v,
    //                             scaleX: toScaleXOut(v),
    //                             scaleY: toScaleYOut(v),
    //                             y: - 300 * easing.easeIn(v)
    //                         }),
    //                         duration: 200,
    //                         onComplete: closeComplete
    //                     })
    //                 ])
    //             ]).start();
    //         }

    //         document.addEventListener('click', openModal);
    //         document.addEventListener('click', cancelModal);
    //         document.querySelector('.submit').addEventListener('click', submitModal);
    //     `;
    //     document.body.appendChild(script);

    // }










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
    console.log("Received the userdata at the content.js page : " , res);
    
    userProfData = res.userInfoContent.info; 
    userProfJwtToken = res.userInfoContent.jwtToken;

    console.log("User Id for the user : ",userProfData._id);
    console.log("Access token for the user : " , userProfData.accessToken);

    userId = userProfData._id;
    userToken = userProfData.accessToken;

    (async () => {
        await chrome.runtime.sendMessage({
            type: "get-button-count",
            id: userId,
            accessToken: userToken,
            jwtToken: userProfJwtToken,
        },function(response){
            console.log("Count:: ", response.count);
        });
        // do something with response here, not outside the function
        //console.log("Count:: ", response.count);
      })();


})


// Here you are adding the button and eventListner to add the click to the 
// button
// document.addEventListener("focusin", function(event) {
//     if (event.target.classList.contains("ql-editor")) {
//         const parentForm = event.target.closest(".comments-comment-texteditor");

//         if (parentForm && !parentForm.classList.contains("buttons-appended")) {
//             parentForm.classList.add("buttons-appended");

//             let engageBtn = document.createElement("button");
//             engageBtn.classList.add("rounded-button");
//             engageBtn.innerText = "🤝 Engage";

//             parentForm.appendChild(engageBtn);

//             engageBtn.addEventListener("click", function(event) {
//                 processButtonClicked(event, "engage", parentForm);
//             })
//         }
//     }
// });


/** CODE FOR LINKEDIN - WORKING 
document.addEventListener("focusin", function(event) {
    if (event.target.classList.contains("ql-editor")) {
        const parentForm = event.target.closest(".comments-comment-texteditor");

        if (parentForm && !parentForm.classList.contains("buttons-appended")) {
            parentForm.classList.add("buttons-appended");

            // // Get the button counts 
            (async () => {
                await chrome.runtime.sendMessage({
                    type: "get-button-count",
                    id: userId,
                    accessToken: userToken
                },function(response){
                    console.log("Count:: ", response.count);
                });
                })();

            let buttonContainer = document.createElement("div");
            buttonContainer.className = "SOCIALSCRIBE_BUTTONS";

            let buttonArray = ["👍", "👎", "🤝 Engage", "🤗 Support", "😂 Joke", "💡 Idea", "❓ Questions"];
            let buttonAttributes = ["Positive", "Negative", "Engaging", "Supportive", "Joking", "Idealistic", "Questioning"];

            let buttonMap = {};

            for(let i = 0; i < buttonArray.length; i++) {
                buttonMap[buttonArray[i]] = buttonAttributes[i];
            }

            //console.log(buttonMap);

            buttonArray.forEach(function(buttonName) {
                let button = document.createElement("button");
                button.classList.add("rounded-button");
                button.innerText = buttonName;
                console.log(buttonMap[buttonName]);

                buttonContainer.appendChild(button);

                button.addEventListener("click", function(event) {
                    processButtonClicked(event, buttonMap[buttonName], parentForm);
                });
            });

            if(userToken){
                if(!counterDisplay){
                    // Add a counter display
                    counterDisplay = document.createElement("p");
                    counterDisplay.id = 'buttonClickCounter';
                    counterDisplay.href = 'https://www.youtube.com/';
                    //counterDisplay.innerText = `${buttonClickCount}/${freeButtonCounts} replies`;
                    counterDisplay.style.fontSize = '10px'; 
                    counterDisplay.style.color = 'blue';
                    //counterDisplay.style.textAlign = 'left';
                }
    
                counterDisplay.innerText = `${buttonClickCount?buttonClickCount:0}/${freeButtonCounts} replies`;
                buttonContainer.appendChild(counterDisplay);
    
                
                if(!paymentLink){
                    // Add a link to your payment page
                    paymentLink = document.createElement("a");
                    paymentLink.href = 'https://www.youtube.com/'; // Replace with your payment page URL
                    paymentLink.innerText = 'Get more';
                    paymentLink.style.fontSize = '10px'; 
                    paymentLink.style.color = 'blue';
                    //paymentLink.style.textAlign = 'left';
                    //paymentLink.style.marginTop = '10px'; 
                }
    
                buttonContainer.appendChild(paymentLink);
    
            }
            // Append the button container to the parent form
            const commentBoxForm = parentForm.closest(".comments-comment-box__form");
            commentBoxForm.insertBefore(buttonContainer, parentForm.nextSibling);

        }
    }
});
**/ 

/**

//Here you add the functionality of button clicking 
async function processButtonClicked(event, buttonType, parentForm) {
    if (loading) {
        console.log('already loading');
        return;
    }

    // checking if the user has logged in or not 
    if(!userToken){
        console.log("User not logged in");

        // Disable all buttons and show subscription message
        document.querySelectorAll(".rounded-button").forEach(function(button) {
            button.setAttribute("disabled", true);
            button.classList.add("disabled");
        });

        alert("Please sign up to continue using our services.");
        return;
    }

    // Checking if the count is valid or not 
    if(buttonClickCount >= freeButtonCounts) {
        // Disable all buttons and show subscription message
        document.querySelectorAll(".rounded-button").forEach(function(button) {
            button.setAttribute("disabled", true);
            button.classList.add("disabled");
        });
        alert("Please subscribe to continue using our services.");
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
            accessToken: userToken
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


    const parent = event.currentTarget.closest(".feed-shared-update-v2");
    const elements = parent.getElementsByClassName("feed-shared-update-v2__description-wrapper")
    let text = elements[0].innerText;
    const textWithoutSeeMore = text.replace(/…see more/g, "");
    //You'll have to open the post before using the extension !! 
    console.log(textWithoutSeeMore);

    loading = true
    processButton = event.currentTarget
    processParent = parentForm

    console.log("Message sent with buttonType: ", buttonType); 
    console.log("User OpenAI Key: ", userOpenAIKey);
    
    (async () => {
        const response = chrome.runtime.sendMessage({
            type: "generate-comment",
            buttonType: buttonType,
            event: event,
            parentForm: parentForm,
            text: textWithoutSeeMore,
            openAIKey: userOpenAIKey,
        },function(response){
            console.log("Response from the background.js: ", response);
        });
        // do something with response here, not outside the function
        console.log(response);
      })();

}
**/


/** CODE FOR X  */

document.addEventListener("focusin", function(event) {
    if (event.target.classList.contains(classListContainer)) {
        const parentForm = event.target.closest(targetClosest);

        console.log(parentForm);

        if (parentForm && !parentForm.classList.contains("buttons-appended")) {
            parentForm.classList.add("buttons-appended");

            // Get the button counts
            (async () => {
                await chrome.runtime.sendMessage({
                    type: "get-button-count",
                    id: userId,
                    accessToken: userToken,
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

            if (userToken) {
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
                console.log(commentBoxForm);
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
    if(!userToken){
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
            accessToken: userToken,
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
        console.log(textFiltered);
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

            console.log("Comment received from API Call: ", request.comment); 

            emulateWriting(processParent, request.comment, site);
            break;
        case "get-button-count-response": 
            buttonClickCount = request.count;
            freeButtonCounts = request.totalCount;
            console.log("Count received from API Call: ", request.count);
            console.log("Total count received from API Call: " , request.totalCount);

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
