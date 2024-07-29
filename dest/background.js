/*global chrome*/

const userButtonCounts = {};



chrome.runtime.onConnect.addListener(function(request) {
    request.onMessage.addListener(function(request, sender, sendResponse) {
        return !0; 
    });
}); 

// Getting settings page in the separate tab 
chrome.action.onClicked.addListener(() => {
    if (chrome.runtime.openOptionsPage) {
        chrome.runtime.openOptionsPage();
      } else {
        window.open(chrome.runtime.getURL('./assets/settings.html'));
      }
});

// Opening the Login page on instalation 
chrome.runtime.onInstalled.addListener(function(details) {
    if (details.reason === "install") {
      chrome.tabs.create({ url: "https://socialscribe-aipoool.onrender.com/login" }); // Replace the URL with the login page here 
      chrome.runtime.setUninstallURL('https://socialscribe.aipoool.com/leaving/');
    }
  });


// Getting the user details
chrome.runtime.onMessageExternal.addListener(function(request, sender, sendResponse) {
    const user = request; 
    

    // settings.js
    chrome.storage.sync.set(
        { data: user }
    ).then(() => {
        console.log("Response sent")
    })


    // content.js
    chrome.storage.sync.set(
        { Data: user }
    ).then(() => {
        console.log("Response to content.js success!");
    })
    
});


//const openAIUrl = "https://aipoool-socialscribe.onrender.com"; // api calling
//const backendUrl = "http://localhost:1997"; // auth mongodb + count 

const backendUrl = "https://aipoool-socialscribe-backend.onrender.com"

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        console.log("Entering the POST bg script")
        if("generate-comment" === request.type){
            return (
                fetch(backendUrl + "/api/generate-response", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        post: request.text,
                        tone: request.buttonType,
                        openAIKey: request.openAIKey,
                        site: request.site
                    })
                }).then((e) => e.json())
                .then((e) => {
                    const response = {
                        type: "generate-comment-response",
                        parentForm: request.parentForm,
                        comment: e.results.comment,
                    }

                    chrome.tabs.query({
                        active: true,
                        currentWindow: true
                    }, function(tabs) {
                        chrome.tabs.sendMessage(tabs[0].id, response, function(response) {
                            console.log('Send Comment Generated', response)
                        });
                    });
                    //sendResponse(e); 
                })
                .catch((e) => {
                    sendResponse("Error occured , please try again 😞");
                }), 
                !0
            );
        }
        else if("get-user-data" === request.type){
            return (
                fetch(backendUrl + "/auth/userdata", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id: request.id,
                        accessToken: request.accessToken
                    })
                }).then((e) => e.json())
                .then(e => {
                    const response = {
                        type: "get-user-data-response",
                        results: e.results,
                    }

                    chrome.tabs.query({
                        active: true,
                        currentWindow: true
                    }, function(tabs) {
                        chrome.tabs.sendMessage(tabs[0].id, response, function(response) {
                            console.log(response)
                        });
                    });
                })
                .catch((e) => {
                    sendResponse("Error occured , please try again 😞");
                }), 
                !0
            );
        }
        else if("get-button-count" === request.type){
            return (
                fetch(backendUrl + "/api/getCounter", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id: request.id,
                        accessToken: request.accessToken
                    })
                }).then((response) => response.json())
                .then(data => {
                    const response = {
                        type: "get-button-count-response",
                        count: data.count,
                        totalCount: data.totalCount,
                    }

                    userButtonCounts[request.id] = data.count;

                    chrome.tabs.query({
                        active: true,
                        currentWindow: true
                    }, function(tabs) {
                        chrome.tabs.sendMessage(tabs[0].id, response, function(response) {
                            console.log('Send Count', response)
                        });
                    });
                    //sendResponse(e); 

                    //sendResponse(e.count); 
                })
                .catch((e) => {
                    sendResponse("Error occured , please try again 😞");
                }), 
                !0
            );
        }
        else if("set-button-count" === request.type){
            const newCount = request.count; 
            userButtonCounts[request.id] = newCount;

            return (
                fetch(backendUrl + "/api/setCounter", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id: request.id,
                        count: newCount,
                        accessToken: request.accessToken
                    })
                })
                .catch((e) => {
                    sendResponse("Error occured , please try again 😞");
                }), 
                !0
            );
        }
        else if("check-key" === request.type){
            return (
                fetch(backendUrl + "/api/check", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        key: request.key
                    })
                }).then((response) => response.json())
                .then(data => {
                    const response = {
                        type: "check-key-response",
                        isValid: data.isValid,
                    }

                    chrome.tabs.query({
                        active: true,
                        currentWindow: true
                    }, function(tabs) {
                        chrome.tabs.sendMessage(tabs[0].id, response, function(response) {
                            console.log(response)
                        });
                    });
                })
                .catch((e) => {
                    sendResponse("Error occured , please try again 😞");
                }), 
                !0
            );
        }
        else {
            console.log("Unknown request type" , request.type);
        }
        return true;
    }
);