const express = require('express')

const router = express.Router()

router.use(express.json()); // for req.body
const { CampaignsModel, validCampaign, validCampaignForPut } = require('../models/campaignsModel');
const { GroupModel } = require('../models/groupsModel');

// הצגת הקמפיינים שהגיעו ליעד
router.get('/target-achieved', async (req, res) => {
  try {
    const result = await CampaignsModel.aggregate([{ $match: { $expr: { $gte: ["$collectedAmountCampaign", "$destinationCampaign"] } } }]);
    if (result.length === 0)
      return res.status(404).send('there are no campaigns that achived the target');
    res.json(result);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})
//הקמפיין שאסף הכי הרבה
router.get('/highest', async (req, res) => {
  try {
    const result = await CampaignsModel.aggregate([
      { $sort: { collectedAmountCampaign: -1 } },
      { $limit: 1 }
    ]);

    if (result.length === 0)
      return res.status(404).send('No campaigns found');
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});


//איו צורך בהרשאה, כל אחד יכול לראות
router.get('/', async (req, res) => {
  try {
    const result = await CampaignsModel.find({})
    if (result.length === 0)
      return res.status(404).send('campaigns not found');
    res.json(result);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})

router.get('/:campaignCode', async (req, res) => {
  try {
    const campaign = await CampaignsModel.find({ campaignCode: req.params.codeCampaign });
    if (campaign.length === 0)
      return res.status(404).send('campaign not found');
    res.send(campaign);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})

router.post('/', async (req, res) => {
  const validBody = validCampaign(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);
  try {

    const campaign = new CampaignsModel(req.body);
    await campaign.save();
    res.status(201).json(campaign);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('error in saving campaign: ' + err.message);
  }
})

router.put("/:codeCampaign/:userId", async (req, res) => {
  const validBody = validCampaignForPut(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const campaign = await CampaignsModel.findOneAndUpdate({ codeCampaign: req.params.codeCampaign }, // חיפוש לפי codeCampaign
        req.body,
        { new: true });
      if (!campaign)
        return res.status(404).send('campaign not found');
      res.json(campaign);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Error updating campaign: ' + err.message);
  }
})

//ממוצע סכומי התרומות שנאספו בקבוצות עבור קמפיין שהתקבל
router.get('/:campaignCode/groups-average/:userId', async (req, res) => {
  const campaignCode = parseInt(req.params.campaignCode); // קבלת קוד הקמפיין מה-URL
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId == 1) {
      const result = await GroupModel.aggregate([
        {
          $match: { codeCampaignsGroup: campaignCode }
        },
        {
          $group: {
            _id: null,
            sumCollected: { $sum: "$collectedAmountGroup" },
            count: { $sum: 1 }
          },
        },
        {
          $project: {
            _id: 0,
            average: { $divide: ["$sumCollected", "$count"] }
          },
        },
      ]);

      if (result.length === 0)
        return res.status(404).send('no groups found for this campaign');

      res.json(result[0]); // החזרת הממוצע
    }
    else
      return (res.status(403).send('this user doesnt have premission'))

  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});


//אין אפשרות למחוק קמפיין אלא רק לעדכן


module.exports = router;

