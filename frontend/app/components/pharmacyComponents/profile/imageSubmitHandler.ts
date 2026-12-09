export default async function submitImage(image: File) {
    const response = await fetch("/api/pharmacy/changeImg", {
        method: "POST",
        headers: {
            "Content-Type": image.type,
        },
        body: image,
    });

    return response.json();
}
