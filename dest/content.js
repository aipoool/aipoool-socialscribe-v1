/*global chrome*/

/**NEED TO STORE THIS IN MONGODB  */

let freeButtonCounts;
//let upCount;
let buttonClickCount;
var parent, elements, text, textFiltered;
let processButton;
let processParent;
let userDataAPI;
let userId;
let userToken;
let upCount;
let userOpenAIKey;
let site;
let counterDisplay;
let paymentLink;
let loginLink;
let openAIKeyChange;
let classListContainer, targetClosest;
let toolbarObserver;
let toolbarEl;
let isKeyValid = false;
let input;
let i;
let txt;
let speed = 10;
let link = document.createElement("link");

link.setAttribute("rel", "stylesheet");
link.setAttribute("href", chrome.runtime.getURL("styles.css"));
document.head.appendChild(link);

let loading = false; // You are checking if the process is loading or not

function checkSiteAndNotify() {
  const url = window.location.href;

  if (url.includes("linkedin.com")) {
    site = "LinkedIn";
    classListContainer = "ql-editor";
    targetClosest = ".comments-comment-texteditor";
  } else if (url.includes("x.com")) {
    site = "Twitter";
    classListContainer = "public-DraftEditor-content";
    targetClosest = ".css-175oi2r.r-18u37iz.r-184en5c";
  }

  if (site) {
    chrome.runtime.sendMessage({ openedIn: site });
  } else {
    console.log("The extension is not opened in LinkedIn or Twitter.");
  }

}

async function checkApiKeyAuthorizationAsync(secretKey) {
  // Check if the API key is valid
  (async () => {
    await chrome.runtime.sendMessage(
      {
        type: "check-key",
        key: secretKey
      },
      function (response) {
        console.log("Is the Key valid?::: ", isKeyValid);
      }
    );
  })();
}

// Call this function when your extension is loaded or activated
checkSiteAndNotify();

chrome.storage.sync.get(["Data"]).then(async (res) => {

  console.log("Received the userdata at the content.js page : ", res);
  console.log(res.Data.userData._id);
  userId = res.Data.userData._id;
  userToken = res.Data.userData.accessToken;

  (async () => {
    await chrome.runtime.sendMessage(
      {
        type: "get-user-data",
        id: userId,
        accessToken: userToken,
      },
      function (response) {
        console.log("User data set::: ", userDataAPI);
      }
    )
  })();


  (async () => {
    await chrome.runtime.sendMessage(
      {
        type: "get-button-count",
        id: userId,
        accessToken: userToken,
      },
      function (response) {
        console.log("Count:: ", response.count);
      }
    );
    // do something with response here, not outside the function
    //console.log("Count:: ", response.count);
  })();
});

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

document.addEventListener("focusin", function (event) {
  if (event.target.classList.contains(classListContainer)) {
    const parentForm = event.target.closest(targetClosest);

    if (parentForm && !parentForm.classList.contains("buttons-appended")) {
      parentForm.classList.add("buttons-appended");

      // Get the button counts
      (async () => {
        await chrome.runtime.sendMessage(
          {
            type: "get-button-count",
            id: userId,
            accessToken: userToken,
          },
          function (response) {
            console.log("Count:: ", response.count);
          }
        );
      })();

      let buttonContainer = document.createElement("div");
      buttonContainer.className = "SOCIALSCRIBE_BUTTONS";

      let buttonArray = [
        "👍",
        "👎",
        "🤝 Engage",
        "🤗 Support",
        "😂 Joke",
        "💡 Idea",
        "❓ Question",
      ];
      let buttonAttributes = [
        "Positive",
        "Negative",
        "Engaging",
        "Supportive",
        "Joking",
        "Idealistic",
        "Questioning",
      ];

      let buttonMap = {};

      for (let i = 0; i < buttonArray.length; i++) {
        buttonMap[buttonArray[i]] = buttonAttributes[i];
      }

      buttonArray.forEach(function (buttonName) {
        let button = document.createElement("button");
        button.classList.add("rounded-button");
        button.innerText = buttonName;
        console.log(buttonMap[buttonName]);

        buttonContainer.appendChild(button);

        button.addEventListener("click", function (event) {
          processButtonClicked(event, buttonMap[buttonName], parentForm);
          //console.log(`${buttonMap[buttonName]} is pressed`)
        });
      });

      // To redirect user to Login page 
      loginLink = document.createElement("a");
      loginLink.href = "https://socialscribe-aipoool.onrender.com/login";
      loginLink.innerText = "Login to SocialScribe";
      // Apply inline styles to the counter display
      loginLink.style.display = "inline-block";
      loginLink.style.marginLeft = "10px";
      loginLink.style.padding = "3px 8px";
      loginLink.style.borderRadius = "9999px";
      loginLink.style.fontSize = "10px";
      loginLink.style.fontWeight = "700";
      loginLink.style.fontFamily = "'Roboto', sans-serif";
      loginLink.style.color = "#ffffff";
      loginLink.style.backgroundColor = "#537bda";
      loginLink.style.border = "1px solid #ffffff";
      loginLink.style.boxShadow = "0 0 5px rgba(255, 255, 255, 0.5)";

      // To redirect user to Login page 
      openAIKeyChange = document.createElement("a");
      openAIKeyChange.href = "chrome-extension://bhnpbgfnodkiohanbolcdkibeibncobf/assets/settings.html";
      openAIKeyChange.innerText = "Go to Settings page";
      // Apply inline styles to the counter display
      openAIKeyChange.style.display = "inline-block";
      openAIKeyChange.style.marginLeft = "10px";
      openAIKeyChange.style.padding = "3px 8px";
      openAIKeyChange.style.borderRadius = "9999px";
      openAIKeyChange.style.fontSize = "10px";
      openAIKeyChange.style.fontWeight = "700";
      openAIKeyChange.style.fontFamily = "'Roboto', sans-serif";
      openAIKeyChange.style.color = "#ffffff";
      openAIKeyChange.style.backgroundColor = "#537bda";
      openAIKeyChange.style.border = "1px solid #ffffff";
      openAIKeyChange.style.boxShadow = "0 0 5px rgba(255, 255, 255, 0.5)";

      if (userToken) {
        if(!isKeyValid) {
          buttonContainer.appendChild(openAIKeyChange);
        }
        else {
          if (!counterDisplay) {
            // Add a counter display
            counterDisplay = document.createElement("p");
            counterDisplay.id = "buttonClickCounter";
            // Apply inline styles to the counter display
            counterDisplay.style.display = "inline-block";
            counterDisplay.style.marginLeft = "5px";
            counterDisplay.style.padding = "3px 8px";
            counterDisplay.style.borderRadius = "9999px";
            counterDisplay.style.fontSize = "10px";
            counterDisplay.style.fontWeight = "700";
            counterDisplay.style.fontFamily = "'Roboto', sans-serif";
            counterDisplay.style.color = "#ffffff";
            counterDisplay.style.backgroundColor = "#537bda";
            counterDisplay.style.border = "1px solid #ffffff";
            counterDisplay.style.boxShadow = "0 0 5px rgba(255, 255, 255, 0.5)";
          }
  
          counterDisplay.innerText = `${
            buttonClickCount ? buttonClickCount : 0
          }/${freeButtonCounts ? freeButtonCounts : 10} replies`;
          buttonContainer.appendChild(counterDisplay);
  
          if (!paymentLink) {
            // Add a link to your payment page
            paymentLink = document.createElement("a");
            paymentLink.href = "https://socialscribe.aipoool.com/get-more/"; // Replace with your payment page URL
            paymentLink.innerText = "Get more replies";
            // Apply inline styles to the counter display
            paymentLink.style.display = "inline-block";
            paymentLink.style.marginLeft = "5px";
            paymentLink.style.padding = "3px 8px";
            paymentLink.style.borderRadius = "9999px";
            paymentLink.style.fontSize = "10px";
            paymentLink.style.fontWeight = "700";
            paymentLink.style.fontFamily = "'Roboto', sans-serif";
            paymentLink.style.color = "#ffffff";
            paymentLink.style.backgroundColor = "#537bda";
            paymentLink.style.border = "1px solid #ffffff";
            paymentLink.style.boxShadow = "0 0 5px rgba(255, 255, 255, 0.5)";
          }
  
          buttonContainer.appendChild(paymentLink);
        }

      } else {
        buttonContainer.appendChild(loginLink);
      }

      // Append the button container to the parent form
      var commentBoxForm;
      if (site === "LinkedIn") {
        commentBoxForm = parentForm.closest(".comments-comment-box__form");
      } else if (site === "Twitter") {
        //commentBoxForm = parentForm.closest('.css-175oi2r.r-ymttw5');
        commentBoxForm = parentForm.closest(".css-175oi2r.r-3pj75a");
      }
      commentBoxForm.insertBefore(buttonContainer, parentForm.nextSibling);
    }
  }
});

async function processButtonClicked(event, buttonType, parentForm) {
  if (loading) {
    console.log("already loading");
    return;
  }

  // checking if the user has logged in or not
  if (!userToken) {
    console.log("User not logged in");

    // Disable all buttons and show subscription message
    document.querySelectorAll(".rounded-button").forEach(function (button) {
      button.setAttribute("disabled", true);
      button.classList.add("disabled");

      button.addEventListener("click", function () {
        alert("Please sign up to continue using our services.");
        document.appendChild(loginLink);
      });
    });

    alert("Please sign up to continue using our services.");
    return;
  }

  if (!isKeyValid) {
    console.log("OpenAI Key not correct");

    // Disable all buttons and show subscription message
    document.querySelectorAll(".rounded-button").forEach(function (button) {
      button.setAttribute("disabled", true);
      button.classList.add("disabled");

      button.addEventListener("click", function () {
        alert(
          "Your API key seems to be invalidated. Kindly check it or generate a new one"
        );
        document.appendChild(openAIKeyChange);
      });
    });

    alert(
      "Your API key seems to be invalidated. Kindly check it or generate a new one"
    );
    return;
  }

  // Checking if the count is valid or not
  if (buttonClickCount >= freeButtonCounts) {
    // Disable all buttons and show subscription message
    document.querySelectorAll(".rounded-button").forEach(function (button) {
      button.setAttribute("disabled", true);
      button.classList.add("disabled");

      button.addEventListener("click", function () {
        alert("Please subscribe to continue using our services.");
      });
    });
    paymentLink.innerText = "Out of replies? Get more replies here..";
    alert("Please subscribe to continue using our services.");

    return;
  }

  //buttonClickCount += 1;

  // set the buttonCount
  (async () => {
    buttonClickCount += 1;
    console.log("After set: ", buttonClickCount);
    await chrome.runtime
      .sendMessage({
        type: "set-button-count",
        id: userId,
        count: buttonClickCount,
        accessToken: userToken,
      })
      .then((response) => {
        console.log("Count Updated:: ", response);
        // upCount = buttonClickCount + 1;
      })
      .catch((error) => {
        console.error("Error: ", error);
      });
    // do something with response here, not outside the function
    //console.log("Count:: ", response.count);
  })();

  // // upCount = buttonClickCount + 1;
  //let counterDisplay = document.getElementById('buttonClickCounter');
  if (counterDisplay) {
    counterDisplay.innerText = `${buttonClickCount}/${freeButtonCounts} replies`;
  }

  document.querySelectorAll(".rounded-button").forEach(function (button) {
    button.setAttribute("disabled", true);
    button.classList.add("disabled");
  });

  event.currentTarget.classList.add("loading-animation");

  if (site === "LinkedIn") {
    parent = event.currentTarget.closest(".feed-shared-update-v2");
    elements = parent.getElementsByClassName(
      "feed-shared-update-v2__description-wrapper"
    );
    text = elements[0].innerText;
    textFiltered = text.replace(/…see more/g, "");
    /**You'll have to open the post before using the extension !! */
    console.log(textFiltered);
  } else if (site === "Twitter") {
    parent = event.currentTarget.closest(
      ".css-175oi2r.r-18u37iz.r-1udh08x.r-i023vh.r-1qhn6m8.r-1ny4l3l"
    );
    elements =
      event.currentTarget.parentElement.parentElement.parentElement
        .parentElement.parentElement.parentElement.parentElement.parentElement
        .children;
    text = elements[0].innerText
      ? elements[0].innerText
      : elements[2].innerText;
    textFiltered = text.split("Post your reply")[0].trim();

    /**You'll have to open the post before using the extension !! */
    console.log(textFiltered);
  } else {
    console.log("Invalid site");
  }

  loading = true;
  processButton = event.currentTarget;
  processParent = parentForm;

  (async () => {
    const response = chrome.runtime.sendMessage(
      {
        type: "generate-comment",
        buttonType: buttonType,
        event: event,
        parentForm: parentForm,
        text: textFiltered,
        openAIKey: userOpenAIKey,
        site: site,
      },
      function (response) {
        console.log("Response from the background.js: ", response);
      }
    );
    // do something with response here, not outside the function
    console.log(response);
  })();
}

chrome.runtime.onMessage.addListener(async function (request, sender, sendResponse) {
  switch (request.type) {
    case "generate-comment-response":
      loading = false;
      processButton.classList.remove("loading-animation");

      document.querySelectorAll(".rounded-button").forEach(function (button) {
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
      console.log("Total count received from API Call: ", request.totalCount);

      //let counterDisplay = document.getElementById('buttonClickCounter');
      if (counterDisplay) {
        counterDisplay.innerText = `${buttonClickCount}/${freeButtonCounts} replies`;
      }
      break;
    case "get-user-data-response":
      console.log("DATA FROM /auth/userdata: ", request.results);
      console.log("KEY FROM /auth/userdata: ", request.results.openAIKey);
      userDataAPI = request.results;
      userOpenAIKey = request.results.openAIKey;
      await checkApiKeyAuthorizationAsync(userOpenAIKey);
      break;
      case "check-key-response":
        console.log("DATA FROM /api/check: ", request.isValid);

        isKeyValid = request.isValid;
        console.log(isKeyValid);
        break;
    default:
      console.log("unknown request type", request.type);
  }
});

function emulateWriting(parentElement, text, site) {
  if (site === "LinkedIn") {
    console.log(`Executing the ${site} block`);
    input = parentElement.querySelector(".ql-editor p");

    // If ".ql-editor p" does not exist, check for ".ql-editor.ql-blank p"
    if (!input) {
      input = parentElement.querySelector(".ql-editor.ql-blank p");
    }

    /** 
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
            }, 10);
        } else {
            console.log('No input element found');
        }
        */

    const uniqueID = generateUniqueID("socialscribe-typing");
    input.id = uniqueID;
    // if (input) {
    //   input.innerHTML = `${text}`;
    //   input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
    // }

    if (input) {
      // Clear the inner text of the comment box
      input.innerHTML = ``;
      i = 0;
      txt = text;
      typeWriter(uniqueID);
    }
  } else if (site === "Twitter") {
    console.log(`Executing the ${site} block`);
    input = document.querySelector('[data-text="true"]')?.parentElement;
    // const uniqueID = "socialscribe-typing";
    // input.id = uniqueID;

    if (input) {
      input.innerHTML = `${text}`;
      input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
    }

    // if (input) {
    //   // Clear the inner text of the comment box
    //   input.innerHTML = ``;
    //   i = 0;
    //   txt = text;
    //   typeWriter(uniqueID);
    // }
  } else {
    console.log("Invalid site request!");
  }
}

function typeWriter(commentBoxId) {
  if (i < txt.length) {
    document.getElementById(commentBoxId).innerHTML += txt.charAt(i);
    i++;
    setTimeout(() => typeWriter(commentBoxId), speed);
  }
}

function generateUniqueID(baseID) {
  const timestamp = Date.now(); // Get a unique timestamp
  return `${baseID}-${timestamp}`;
}
