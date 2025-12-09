const express = require('express')
const router = express.Router()

router.use(express.json()); // for req.body
const { DonationsModel, validDonation } = require('../models/donationsModel');
const { GroupModel } = require('../models/groupsModel');
const { CampaignsModel } = require('../models/campaignsModel');
const { FundraisersModel } = require('../models/fundraiserModel')
const { DonatersModel } = require('../models/donatersModel')

//תרומה מקסימלית 
router.get('/maximum-donation/:campaignCode/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const campaignCode = parseInt(req.params.campaignCode);
      const result = await DonationsModel.aggregate([
        {
          //איחוד לתורמים ותרומות
          $lookup: {
            from: "donaters",
            localField: "codeDonaterDonation",
            foreignField: "idDonater",
            as: "donaterDetails"
          }
        },
        //הוספת מתרימים
        {
          $lookup: {
            from: "fundraisers",
            localField: "donaterDetails.codeFundraiserDonater",
            foreignField: "idFundraiser",
            as: "fundraiserDetails"
          }
        },
        // הוספת קבוצות
        {
          $lookup: {
            from: "groups",
            localField: "fundraiserDetails.codeGroupFundraiser",
            foreignField: "idGroup",
            as: "groupDetails"
          }
        },
        // פילטר לפי קמפיין שהתקבל
        {
          $match: {
            "groupDetails.codeCampaignsGroup": campaignCode
          }
        },
        {
          $group: {
            _id: null,
            maximumDonation: { $max: "$sumDonation" }
          }
        }
      ]);

      if (result.length === 0)
        return res.status(404).send('there are no donation for this campaign');

      res.json({ maximumDonation: result[0].maximumDonation });
    }
    else
      return (res.status(403).send('this user doesnt have premission'))

  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});
//תרומה מינימלית 
router.get('/minimum-donation/:campaignCode/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const campaignCode = parseInt(req.params.campaignCode);
      const result = await DonationsModel.aggregate([
        {
          //איחוד לתורמים ותרומות
          $lookup: {
            from: "donaters",
            localField: "codeDonaterDonation",
            foreignField: "idDonater",
            as: "donaterDetails"
          }
        },
        //הוספת מתרימים
        {
          $lookup: {
            from: "fundraisers",
            localField: "donaterDetails.codeFundraiserDonater",
            foreignField: "idFundraiser",
            as: "fundraiserDetails"
          }
        },
        // הוספת קבוצות
        {
          $lookup: {
            from: "groups",
            localField: "fundraiserDetails.codeGroupFundraiser",
            foreignField: "idGroup",
            as: "groupDetails"
          }
        },
        // פילטר לפי קמפיין שהתקבל
        {
          $match: {
            "groupDetails.codeCampaignsGroup": campaignCode
          }
        },
        {
          $group: {
            _id: null,
            minimumDonation: { $min: "$sumDonation" }
          }
        }
      ]);

      if (result.length === 0)
        return res.status(404).send('there are no donation for this campaign');

      res.json({ minimumDonation: result[0].minimumDonation });
    }
    else
      return (res.status(403).send('this user doesnt have premission'))

  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

router.get('/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const result = await DonationsModel.find({})
      if (result.length === 0)
        return res.status(404).send('No donations found');
      res.json(result);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})

router.get('/:donationCode/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const donation = await DonationsModel.find({ codeDonation: req.params.donationCode });
      if (donation.length === 0)
        return res.status(404).send('donation not found');
      res.send(donation);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
})


router.post('/', async (req, res) => {
  const validBody = validDonation(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);
  try {
    const codeDonaterDonation = req.body.codeDonaterDonation;
    // מציאת התורם
    const donater = await DonatersModel.findOne({ idDonater: codeDonaterDonation });
    if (!donater) {
      console.error('Donater not found');
      return res.status(404).send('Donater not found');
    }
    // מציאת המתרים
    const fundraiser = await FundraisersModel.findOne({ idFundraiser: donater.codeFundraiserDonater });
    if (!fundraiser) {
      console.error('Fundraiser not found');
      return res.status(404).send('Fundraiser not found');
    }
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
    // שמירת התרומה רק אם הקמפיין פעיל
    const donation = new DonationsModel(req.body);
    await donation.save();
    const sumDonation = parseFloat(req.body.sumDonation);

    console.log('Donation saved:', donation);

    // עדכון סכומים של תורם, מתרים, קבוצה וקמפיין
    donater.sumDonater += sumDonation;
    await donater.save();

    fundraiser.collectedAmountFundraiser += sumDonation;
    await fundraiser.save();

    group.collectedAmountGroup += sumDonation;
    await group.save();

    campaign.collectedAmountCampaign += sumDonation;
    await campaign.save();

    res.status(201).json(donation);
  } catch (err) {
    console.error('Error in saving donation:', err.message);
    res.status(500).send('Error in saving donation: ' + err.message);
  }
});





//אין PUT כי אא לערוך תמונה, במקרה שרוצים להגדיל את הסכום מוסיפים תרומה
//אא למחוק תרומה לכן אין DELETE


module.exports = router;

