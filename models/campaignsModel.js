const mongoose = require('mongoose');
const Joi = require('joi');

const campaignSchema = new mongoose.Schema({
    codeCampaign: { type: Number, unique: true },
    nameCampaign: String,
    dateStartCampaign: Date,
    dateEndCampaign: Date,
    destinationCampaign: Number,
    collectedAmountCampaign: { type: Number, default: 0 }
});

const campaignsModel = mongoose.model("campaigns", campaignSchema);
exports.CampaignsModel = campaignsModel;

exports.validCampaign = (_bodyData) => {
    const joiSchema = Joi.object({
        codeCampaign: Joi.number().integer().required(),
        nameCampaign: Joi.string().max(15).min(2).required(),
        dateStartCampaign: Joi.date().greater('now').required(),
        dateEndCampaign: Joi.date().greater(Joi.ref('dateStartCampaign')).required(),
        destinationCampaign: Joi.number().positive().required(),
        collectedAmountCampaign: Joi.number().min(0)
    });
    return joiSchema.validate(_bodyData);
};
exports.validCampaignForPut = (_bodyData) => {
    const joiSchema = Joi.object({
        codeCampaign: Joi.number().integer().forbidden(),
        nameCampaign: Joi.string().max(15).min(2),
        dateStartCampaign: Joi.date().greater('now'),
        dateEndCampaign: Joi.date().greater(Joi.ref('dateStartCampaign')),
        destinationCampaign: Joi.number().positive(),
        collectedAmountCampaign: Joi.number()
    }).min(1).max(5);
    return joiSchema.validate(_bodyData);
};


