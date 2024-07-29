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
    }
    chrome.runtime.setUninstallURL("https://socialscribe.aipoool.com/leaving/");
  });


// Getting the user details
chrome.runtime.onMessageExternal.addListener(function(request, sender, sendResponse) { 
    if(request.type === "socialscribe-login-data"){

        // receiving the data here 
        const userDataFromSite = request.info;
        const userjwtToken = request.jwtToken; 

        // setting up the data here so that we could make sure that each part of the extension could use that daat

        const combinedInfo = {
            info : request.info,
            jwtToken : request.jwtToken
        };

        chrome.storage.sync.set({ 
            userInfoContent: combinedInfo,
        }).then(() => {
          console.log("Response to content.js success!");
        });

        return true; 
      
      } 
});


//const openAIUrl = "https://aipoool-socialscribe.onrender.com"; // api calling
//const backendUrl = "http://localhost:1997"; // auth mongodb + count 

const backendUrl = "https://socialscribe-v1-backend.onrender.com"

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        console.log("Entering the POST bg script")
        if("generate-comment" === request.type){
            return (
                fetch(backendUrl + "/api/generate-response", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        'Authorization': `Bearer ${request.jwtToken}`, 
                    },
                    body: JSON.stringify({
                        post: request.text,
                        tone: request.buttonType,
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
        else if("get-button-count" === request.type){
            return (
                fetch(backendUrl + "/api/getCounter", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        'Authorization': `Bearer ${request.jwtToken}`,
                    },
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
                    headers: { 
                        "Content-Type": "application/json",
                        'Authorization': `Bearer ${request.jwtToken}`, 
                    },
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
        else {
            console.log("Unknown request type" , request.type);
        }
        return true;
    }
);