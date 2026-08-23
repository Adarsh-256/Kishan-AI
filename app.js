let chatMessages = document.getElementById("chatMessages");
let imageInput = document.getElementById('imageInput');
let previewImage  = document.getElementById("previewImage");
let uploadButton = document.getElementById("uploadButton");
let chatInput = document.getElementById("chatInput");

imageInput.addEventListener('change', function(){
    let file = imageInput.files[0];
    alert("image uploaded successfully");
    previewImage.src = URL.createObjectURL(file);
    previewImage.setAttribute('alt', file.name);

});



uploadButton.addEventListener('click',  async function(){
    let message = chatInput.value;
    if(imageInput.files.length>0){
        let file = imageInput.files[0];
        chatMessages.innerHTML +=  `<div class="alert alert-primary mt-2">
                <strong> You:</strong>
                <p class="mb-0"> Image uploaded</p>
            </div>
        `;

        let formData = new FormData();
        formData.append("image", file);
        if(message.trim() !== ""){
            formData.append("message", message);
        }
        chatMessages.innerHTML += `<div class="alert alert-secondary mt-2">
                 KisanAI is analyzing the data...
            </div>
        `;
        try{
            let response = await fetch(
                "http://localhost:8080/api/analyze-image",
                {
                    method: "POST",
                    body:formData
                }
            );

            let data = await response.json();
            if(!response.ok){
                throw new Error(data.error || "Image analysis failed");
            }
            
            chatMessages.innerHTML += `<div class="alert alert-secondary mt-2">
                    <strong> KisanAI:</strong>
                    <p class="mb-0">${data.reply}</p>
                </div>
            `;
        }

catch (error){
      console.log("error:", error);
      chatMessages.innerHTML += `
                <div class="alert alert-danger mt-2">
                    Image analysis failed.
                </div>
            `;    
}
chatInput.value = "";
}
 else {

        if (message.trim() === "") {
            return;
        }

        chatMessages.innerHTML += `
            <div class="alert alert-primary mt-2">
                <strong> You:</strong>
                <p class="mb-0">${message}</p>
            </div>
        `;

        try {

            let response = await fetch(
                "http://localhost:8080/api/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        message: message
                    })
                }
            );

            let data = await response.json();

            chatMessages.innerHTML += `
                <div class="alert alert-secondary mt-2">
                    <strong>🤖 KisanAI:</strong>
                    <p class="mb-0">${data.reply}</p>
                </div>
            `;

        } catch (error) {

            console.log("Error:", error);

            chatMessages.innerHTML += `
                <div class="alert alert-danger mt-2">
                    Message failed.
                </div>
            `;
        }

        chatInput.value = "";
    }
});