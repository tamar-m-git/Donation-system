const express = require('express')
const router = express.Router()
router.use(express.json()); // for req.body
const { FundraisersModel, validFundraiser, validFundraiserForPut } = require('../models/fundraiserModel');
const { GroupModel } = require('../models/groupsModel');
const { CampaignsModel } = require('../models/campaignsModel');
//אין צורך בהרשאה לקבלת רשימת המתרימים וכן מתרים מסוים
//כדי שכל אחד יוכל לבחור על ידי איזה מתרים הוא תורם
router.get('/', async (req, res) => {
  try {
    const result = await FundraisersModel.find({})
    if (result.length === 0)
      return res.status(404).send('No fundraisers found');
    res.json(result);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})

router.get('/:fundraiserId', async (req, res) => {
  try {
    const fundraiser = await FundraisersModel.find({ idFundraiser: req.params.fundraiserId });
    if (fundraiser.length === 0)
      return res.status(404).send('fundraiser not found');
    res.send(fundraiser);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})
//אין צורך בהרשאה להוספת מתרים כיון שכל אחד יכול להוסיף את עצמו
router.post('/', async (req, res) => {
  const validBody = validFundraiser(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);
  try {

    const fundraiser = new FundraisersModel(req.body);
    // מציאת הקבוצה
    const group = await GroupModel.findOne({ idGroup: fundraiser.codeGroupFundraiser });
    if (!group) {
      console.error('Group not found');
      return res.status(404).send('Group not found');
    }

    // מציאת הקמפיין
    const campaign = await CampaignsModel.findOne({ codeCampaign: group.codeCampaignsGroup });
    if (!campaign) {
      console.error('Campaign not found');
      return res.status(404).send('Campaign not found');
    }

    // בדיקת תאריך סיום של הקמפיין
    const currentDate = new Date();
    const endDate = new Date(campaign.dateEndCampaign);
    if (currentDate > endDate) {
      console.error('Campaign has already ended.');
      return res.status(400).send('Cannot add donation: Campaign has already ended.');
    }

    await fundraiser.save();
    res.status(201).json(fundraiser);
  }
  catch (err) {
    console.error(err);
    res.status(500).send('error in saving fundraiser: ' + err.message);
  }
})
router.put("/:fundraiserId/:userId", async (req, res) => {
  const validBody = validFundraiserForPut(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);

  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const fundraiserId = parseInt(req.params.fundraiserId);
      if (isNaN(fundraiserId))
        return res.status(400).send('invalid fundraiserId');
      const fundraiser = await FundraisersModel.findOneAndUpdate(
        { idFundraiser: fundraiserId },
        req.body,
        { new: true }
      );
      // מציאת הקבוצה
      const group = await GroupModel.findOne({ idGroup: fundraiser.codeGroupFundraiser });
      if (!group) {
        console.error('Group not found');
        return res.status(404).send('Group not found');
      }

      // מציאת הקמפיין
      const campaign = await CampaignsModel.findOne({ codeCampaign: group.codeCampaignsGroup });
      if (!campaign) {
        console.error('Campaign not found');
        return res.status(404).send('Campaign not found');
      }

      // בדיקת תאריך סיום של הקמפיין
      const currentDate = new Date();
      const endDate = new Date(campaign.dateEndCampaign);
      if (currentDate > endDate) {
        console.error('Campaign has already ended.');
        return res.status(400).send('Cannot add donation: Campaign has already ended.');
      }


      if (!fundraiser)
        return res.status(404).send('fundraiser not found');

      res.json(fundraiser);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  } catch (err) {
    console.error(err);
    res.status(500).send('Error updating fundraiser: ' + err.message);
  }
});

router.delete("/:fundraiserId/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const fundraiserId = parseInt(req.params.fundraiserId);
      if (isNaN(fundraiserId))
        return res.status(400).send('invalid fundraiserId');
      const fundraiser = await FundraisersModel.findOneAndDelete({ idFundraiser: fundraiserId });
      if (!fundraiser)
        return res.status(404).send('fundraiser not found');
      res.json(fundraiser);
    }

    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Error deleting fundraiser: ' + err.message);
  }
})
//מתרים שהתרים את הסכום הכי גבוה של תרומות
module.exports = router;
