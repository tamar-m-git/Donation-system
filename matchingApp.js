const { required } = require('joi');
const db = require('./connectMongo');
const express = require('express')
const port = 3000
const groups = require('./routers/groups')
const campaigns = require('./routers/campaigns')
const donations = require('./routers/donations')
const fundraiser = require('./routers/fundraisers')
const donater = require('./routers/donaters')
const app = express()
app.use('/groups', groups)
app.use('/campaigns', campaigns)
app.use('/donations', donations)
app.use('/fundraisers', fundraiser)
app.use('/donaters', donater)
app.listen(port, () => {
    console.log(`our matching is running in port ${port}`);
});




