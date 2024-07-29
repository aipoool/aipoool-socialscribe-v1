/* global chrome */   
var userProfData, userProfJwtToken;
var buttonCounts = 0;
var totalCount = 10;
const backendUrl = "https://socialscribe-v1-backend.onrender.com"


document.getElementById('loginBtn').addEventListener('click', function() {

    window.location.href = "https://socialscribe-aipoool.onrender.com/login";
});


// Getting the user data from chrome storage 
chrome.storage.sync.get(["userInfoContent"]).then((res) => {
    console.log("Received the userdata at the settings page-userData : " , res);

    userProfData = res.userInfoContent.info; 
    userProfJwtToken = res.userInfoContent.jwtToken;

    console.log(userProfData);
    console.log(userProfJwtToken);

    if (userProfData.accessToken) {
        console.log(userProfData.accessToken)
        document.getElementById('login').style.display = 'none';
        document.getElementById('profile').style.display = 'block';

        // Get the counts from DB
        fetch(backendUrl + "/api/getCounter", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" ,
                'Authorization': `Bearer ${userProfJwtToken}`,
            },
            body: JSON.stringify({
                id: userProfData._id,
                accessToken: userProfData.accessToken
            })
        }).then((response) => response.json())
        .then(data => {
            buttonCounts = data.count;
            totalCount = data.totalCount;
        
            // Update the usage text
            var usageText = document.getElementById('usageText');
            usageText.textContent = buttonCounts + '/' + totalCount + ' replies used';
        })

        // Get the star rating from DB
        fetch(backendUrl + "/api/getUserRating", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" ,
                'Authorization': `Bearer ${userProfJwtToken}`,
            },
            body: JSON.stringify({
                id: userProfData._id,
            })
        }).then((response) => response.json())
        .then(data => {
            updateStarRating(data.rating); // Assuming 'rating' is the key for star rating
        });

        // set the user status to false 
        fetch(backendUrl + "/api/setUserStatus", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" ,
                'Authorization': `Bearer ${userProfJwtToken}`,
            },
            body: JSON.stringify({
                id: userProfData._id,
            })
        }); 



        var userNameTextbox = document.getElementById('userName');
        userNameTextbox.value = userProfData.userName;
        userNameTextbox.readOnly = true;

        var emailTextbox = document.getElementById('email');
        emailTextbox.value = userProfData.email;
        emailTextbox.readOnly = true;

        // Update the usage text
        var usageText = document.getElementById('usageText');
        usageText.textContent = buttonCounts + '/' + totalCount + ' replies used';

    } else {
        document.getElementById('login').style.display = 'block';
        document.getElementById('profile').style.display = 'none';
    }
})



document.getElementById('logoutBtn').addEventListener('click', function() {

    // Clearing the userdata in the storages 
    chrome.storage.sync.clear();
    window.location.reload();

});

// Function to update the star rating based on the rating value
function updateStarRating(rating) {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        const starRating = parseInt(star.getAttribute('data-rating'));
        if (starRating <= rating) {
            star.classList.add('selected');
        } else {
            star.classList.remove('selected');
        }
    });
}



