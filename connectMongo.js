//import the module
const mongoose = require("mongoose");
require("dotenv").config();
//if error happen it’s catch here
async function main() {
  const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_HOST}/${process.env.DB_NAME}?retryWrites=true&w=majority`;

  //the connect function of mongoose get the connection string to local or remote db
  mongoose
    .connect(uri)
    .then(() => console.log("connect!!"))
    .catch((err) => console.error(err));

  //console.log("connect!!");
}
main().catch((err) => console.log(err));
