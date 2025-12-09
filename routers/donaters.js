const express = require('express')
const router = express.Router()
router.use(express.json()); // for req.body

const { DonatersModel, validDonater, validDonaterForPut } = require('../models/donatersModel');
const { GroupModel } = require('../models/groupsModel');
const { CampaignsModel } = require('../models/campaignsModel');
const { FundraisersModel } = require('../models/fundraiserModel')

const { route } = require('./fundraisers');

//פונקציה לקבלת המתרים עם הכי הרבה תורמים
router.get('/most-donors/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId)
        if (isNaN(userId))
            return res.status(400).send("idUser is not valid")
        if (userId === 1) {
            const result = await DonatersModel.aggregate([
                {
                    $group: {
                        _id: "$codeFundraiserDonater",
                        sumDonors: { $sum: 1 }
                    }
                },
                //למיין בסדר יורד
                { $sort: { totalDonors: -1 } },
                { $limit: 1 }
            ]);
            if (result.length === 0)
                return res.status(404).send('No fundraisers found.');
            res.json({
                codeFundraiserDonater: result[0]._id,
                sumDonors: result[0].sumDonors
            });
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
            const result = await DonatersModel.find({})
            if (result.length === 0)
                return res.status(404).send('No Donaters found');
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

router.get('/:donaterId/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId)
        if (isNaN(userId))
            return res.status(400).send("idUser is not valid")
        if (userId === 1) {
            const donater = await DonatersModel.find({ idDonater: req.params.donaterId });
            if (donater.length === 0)
                return res.status(404).send('donater not found');
            res.send(donater);
        }
        else
            return (res.status(403).send('this user doesnt have premission'))



    }
    catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
})

//אין צורך בהרשאה, כל אחד יכול להוסיף תורם
router.post('/', async (req, res) => {
    const validBody = validDonater(req.body);
    if (validBody.error)
        return res.status(400).json(validBody.error.details);
    try {
        const donater = new DonatersModel(req.body);
        await donater.save();
        res.status(201).json(donater);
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

    }
    catch (err) {
        console.error(err);
        res.status(500).send('error in saving donater: ' + err.message);
    }
})

router.put('/:donaterId/:userId', async (req, res) => {
    const validBody = validDonaterForPut(req.body);
    if (validBody.error)
        return res.status(400).json(validBody.error.details);

    try {
        const userId = Number(req.params.userId);
        if (isNaN(userId))
            return res.status(400).send("idUser is not valid");

        if (userId === 1) {
            const donaterId = parseInt(req.params.donaterId);
            if (isNaN(donaterId))
                return res.status(400).send('invalid donaterId');

            // הכנת אובייקט עדכון דינמי
            const updateData = {};
            if (req.body.nameDonater !== undefined) updateData.nameDonater = req.body.nameDonater;
            if (req.body.sumDonater !== undefined) updateData.sumDonater = req.body.sumDonater;
            if (req.body.codeFundraiserDonater !== undefined) updateData.codeFundraiserDonater = req.body.codeFundraiserDonater;

            const donater = await DonatersModel.findOneAndUpdate(
                { idDonater: donaterId },
                updateData,
                { new: true }
            );
            if (!donater)
                return res.status(404).send('donater not found');

            res.json(donater);
        } else {
            return res.status(403).send('this user doesnt have premission');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Error updating donater: ' + err.message);
    }
});
router.delete('/:donaterId/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId)
        if (isNaN(userId))
            return res.status(400).send("idUser is not valid")
        if (userId === 1) {
            const donaterId = parseInt(req.params.donaterId);
            if (isNaN(donaterId))
                return res.status(400).send('invalid donaterId');
            const donater = await DonatersModel.findOneAndDelete({ idDonater: donaterId });
            if (!donater)
                return res.status(404).send('donater not found');
            res.json(donater);
        }
        else
            return (res.status(403).send('this user doesnt have premission'))


    }
    catch (err) {
        console.error(err);
        res.status(500).send('Error deleting donater: ' + err.message);

    }
})

module.exports = router;

