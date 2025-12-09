const express = require('express')
const router = express.Router()

router.use(express.json()); // for req.body
const { GroupModel, validGroup, validGroupForPut } = require('../models/groupsModel');
const { CampaignsModel } = require('../models/campaignsModel');

router.get('/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const result = await GroupModel.find({})
      if (result.length === 0)
        return res.status(404).send('no groups found');
      res.json(result);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('internal server error');
  }
})

router.get('/:groupId/:userId', async (req, res) => {
  try {
    const group = await GroupModel.find({ idGroup: req.params.groupId });

    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      if (group.length === 0)
        return res.status(404).send('group not found');
      res.send(group);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('internal server error');
  }
})

router.post('/:userId', async (req, res) => {
  const validBody = validGroup(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const campaign = await CampaignsModel.findOne({ codeCampaign: req.body.codeCampaignsGroup });
      if (!campaign) {
        console.error('Campaign not found');
        return res.status(404).send('Campaign not found');
      }
      // בדיקת תאריך סיום של הקמפיין
      const currentDate = new Date();
      const endDate = new Date(campaign.dateEndCampaign);
      if (currentDate > endDate) {
        console.error('Campaign ended');
        return res.status(400).send('Cannot add group: Campaign ended');
      }
      const group = new GroupModel(req.body);
      await group.save();
      res.status(201).json(group);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('error in saving group: ' + err.message);
  }
})


router.put("/:groupId/:userId", async (req, res) => {
  const validBody = validGroupForPut(req.body);
  if (validBody.error)
    return res.status(400).json(validBody.error.details);
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {
      const groupId = parseInt(req.params.groupId);
      if (isNaN(groupId))
        return res.status(400).send('invalid groupId');
      // חיפוש הקבוצה לפני השינוי
      const existingGroup = await GroupModel.findOne({ idGroup: groupId });
      if (!existingGroup)
        return res.status(404).send('Group not found');

      // אם קוד הקמפיין השתנה, לבדוק אם הקמפיין החדש קיים
      if (req.body.codeCampaignsGroup && req.body.codeCampaignsGroup !== existingGroup.codeCampaignsGroup) {
        const campaign = await CampaignsModel.findOne({ codeCampaign: req.body.codeCampaignsGroup });
        if (!campaign) {
          console.error('Campaign not found');
          return res.status(404).send('Campaign not found');
        }
        // בדיקת תאריך סיום של הקמפיין
        const currentDate = new Date();
        const endDate = new Date(campaign.dateEndCampaign);
        if (currentDate > endDate) {
          console.error('Campaign ended');
          return res.status(400).send('Cannot update group: Campaign ended');
        }
      }


      const group = await GroupModel.findOneAndUpdate(
        { idGroup: groupId },
        req.body,
        { new: true }
      );

      if (!group)
        return res.status(404).send('Group not found');

      res.json(group)
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('error updating group: ' + err.message);
  }
});

router.delete("/:groupId/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    if (isNaN(userId))
      return res.status(400).send("idUser is not valid")
    if (userId === 1) {

      const groupId = parseInt(req.params.groupId);
      if (isNaN(groupId))
        return res.status(400).send('invalid groupId');
      const group = await GroupModel.findOneAndDelete({ idGroup: groupId });
      if (!group)
        return res.status(404).send('group not found');
      res.json(group);
    }
    else
      return (res.status(403).send('this user doesnt have premission'))
  }
  catch (err) {
    console.error(err);
    res.status(500).send('error deleting group: ' + err.message);
  }
})

module.exports = router;

