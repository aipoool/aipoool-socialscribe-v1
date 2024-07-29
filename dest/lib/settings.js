/* global chrome */
var userProfData;
var activeProfData;
var buttonCounts = 0;
var totalCount = 10;
const backendUrl = "https://aipoool-socialscribe-backend.onrender.com";
let Key = "";

// document.getElementById('openAIKey').addEventListener('input', function(e) {
//     Key = e.target.value;
// });

// document.getElementById('saveChanges').addEventListener('click', function() {
//     if (Key) {
//         // Perform your operations here

//         const keyFormat = /^sk-proj-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20}$/;

//         // Check if the format of OpenAI Key ie valid or not
//         if (!keyFormat.test(Key)) {
//           alert("Invalid OpenAI Key format. Please enter again.");
//           return;
//         }

//         // check if the key is working or not
//         fetch(backendUrl + "/api/check", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//                 key: Key
//             })
//         }).then((response) => response.json())
//         .then(async data => {
//             if(data.isValid){
//                 // send the request to save the key from here itself
//                 try {
//                     await fetch(
//                       "https://aipoool-socialscribe-backend.onrender.com/auth/enter-your-key/success",
//                       {
//                         method: "POST",
//                         headers: { "Content-Type": "application/json" },
//                         body: JSON.stringify(
//                             {
//                                 id: userProfData._id,
//                                 openAIKey: Key,
//                             }),
//                       }
//                     );

//                     alert("OpenAI Key saved successfully !!");
//                     window.location.reload();
//                   } catch (e) {
//                     console.log(e);
//                   }
//             }
//             else {
//                 alert("Unauthorized API key. Please enter an authorized API key !!");
//                 return;
//             }
//         })
//     }
//     else {
//         alert("Please enter an API Key !!")
//     }

document.getElementById("gotoPlans").addEventListener("click", function () {
  window.location.href =
    "https://socialscribe-aipoool.onrender.com/choose-your-plan";
  // Listen for messages
});

document.getElementById("loginBtn").addEventListener("click", function () {
  window.location.href = "https://socialscribe-aipoool.onrender.com/login";
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  // Clearing the userdata in the storages
  chrome.storage.sync.clear();
  window.location.reload();
});

// Getting the user data from chrome storage
chrome.storage.sync.get(["data"]).then(async (res) => {
  /// console.log("Received the userdata at the settings page-userData : ", res);

  userProfData = res.data.userData;

  console.log(res.data.userData._id);
  console.log(res.data.userData.accessToken);


  if (userProfData?.accessToken) {
    console.log(userProfData?.accessToken);
    document.getElementById("login").style.display = "none";
    document.getElementById("profile").style.display = "block";

    // Get the counts from DB
    fetch(backendUrl + "/api/getCounter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: userProfData._id,
        accessToken: userProfData.accessToken,
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        buttonCounts = data.count;
        totalCount = data.totalCount;

        // Update the usage text
        var usageText = document.getElementById("usageText");
        usageText.textContent =
          buttonCounts + "/" + totalCount + " replies used";
      });

    var userNameTextbox = document.getElementById("userName");
    userNameTextbox.value = userProfData.userName;
    userNameTextbox.readOnly = true;

    var emailTextbox = document.getElementById("email");
    emailTextbox.value = userProfData.email;
    emailTextbox.readOnly = true;

    fetch(backendUrl + "/auth/userdata", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: res.data.userData._id,
        accessToken: res.data.userData.accessToken,
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log(data.results);
        console.log(
          "After setting the data into the activeProfData : ",
          data.results
        );
        let activeSubscription;
  
        if (data.results.subType === "premium") {
          activeSubscription = "SocialScribe PREMIUM Plan";
        } else if (data.results.subType === "pro") {
          activeSubscription = "SocialScribe PRO Plan";
        } else {
          activeSubscription = "SocialScribe FREE Plan";
        }
        var activeSubs = document.getElementById("activeSubscription");
        activeSubs.value = activeSubscription;
        activeSubs.readOnly = true;
      });


    // Update the usage text
    var usageText = document.getElementById("usageText");
    usageText.textContent = buttonCounts + "/" + totalCount + " replies used";
  } else {
    document.getElementById("login").style.display = "block";
    document.getElementById("profile").style.display = "none";
  }
});
