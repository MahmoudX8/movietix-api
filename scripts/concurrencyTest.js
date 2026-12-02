require("dotenv").config();
const token = "#";
const showtimeId = 1;

async function main(){
    const requests = [];
    for (let i = 0; i < 10; i++) {
        requests.push(
            fetch(`${process.env.BASE_URL}/bookings/${showtimeId}`,{
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({seatsIds: [2]})
        }))
    }
    const responses = await Promise.all(requests);
    const statuses = responses.map(r => r.status);
    console.log(statuses);
};
main().catch((err)=>console.log(err));