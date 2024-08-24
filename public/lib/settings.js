/* global chrome */   
var userProfData, userProfJwtToken;
var buttonCounts = 0;
var totalCount = 10;
const backendUrl = "https://socialscribe-v1-backend.onrender.com";

document.getElementById('loginBtn').addEventListener('click', function() {
    window.location.href = "https://socialscribe-aipoool.onrender.com/login";
});

// Initially hide the profile section and loading overlay
document.getElementById('profile').style.display = 'none';
document.getElementById('loadingOverlay').style.display = 'none';

// Getting the user data from chrome storage 
chrome.storage.sync.get(["userInfoContent"]).then(async (res) => {
    console.log("Received the userdata at the settings page-userData : ", res);

    userProfData = res.userInfoContent?.info; 
    userProfJwtToken = res.userInfoContent?.jwtToken;

    console.log("User id here ::: ", userProfData?.id);

    if (userProfJwtToken) {
        // Hide the login section and show the loading overlay
        document.getElementById('login').style.display = 'none';
        document.getElementById('loadingOverlay').style.display = 'flex';

        try {
            // Get the counts from DB
            const countResponse = await fetch(backendUrl + "/api/getCounter", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${userProfJwtToken}`,
                },
                body: JSON.stringify({ id: userProfData.id })
            });
            const countData = await countResponse.json();
            buttonCounts = countData.count;
            totalCount = countData.totalCount;

            // Update the usage text
            var usageText = document.getElementById('usageText');
            usageText.textContent = buttonCounts + '/' + totalCount + ' replies used';

            // Get the star rating from DB
            const ratingResponse = await fetch(backendUrl + "/api/getUserRating", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    'Authorization': `Bearer ${userProfJwtToken}`,
                },
                body: JSON.stringify({ id: userProfData.id })
            });
            const ratingData = await ratingResponse.json();
            updateStarRating(ratingData.rating);

        } catch (error) {
            console.error('Failed to fetch data:', error);
            // Optionally handle the error (e.g., show an error message to the user)
        } finally {
            // Hide loading overlay and show the profile section once data is fully loaded
            document.getElementById('loadingOverlay').style.display = 'none';
            document.getElementById('profile').style.display = 'block';
        }

        var userNameTextbox = document.getElementById('userName');
        userNameTextbox.value = userProfData.userName;
        userNameTextbox.readOnly = true;

        var emailTextbox = document.getElementById('email');
        emailTextbox.value = userProfData.email;
        emailTextbox.readOnly = true;

    } else {
        // Show login section and hide profile if no valid JWT token
        document.getElementById('login').style.display = 'block';
        document.getElementById('profile').style.display = 'none';
    }
});

// JavaScript: Modified the event listener to include API call and loading animation
document.getElementById('logoutBtn').addEventListener('click', async function() {
    const logoutBtn = this;
    
    // Start loading animation
    logoutBtn.classList.add('loading');
    logoutBtn.disabled = true;
    logoutBtn.textContent = 'Logging out...';

    try {
        // Call backend route to clear Redis cache
        const response = await fetch(backendUrl + "/auth/logout", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json" ,
                'Authorization': `Bearer ${userProfJwtToken}`,
            },
            body: JSON.stringify({
                id: userProfData.id,
            })
        });

        if (!response.ok) {
            throw new Error('Failed to clear Redis cache.');
        }

        // If backend call is successful, clear storage and reload
        chrome.storage.sync.clear();
        window.location.reload();

    } catch (error) {
        console.error('Logout failed:', error);
        // Optionally handle the error (e.g., show an error message to the user)
    } finally {
        // End loading animation
        logoutBtn.classList.remove('loading');
        logoutBtn.disabled = false;
        logoutBtn.textContent = 'Logout';
    }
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
