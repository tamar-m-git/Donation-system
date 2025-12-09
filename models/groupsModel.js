const mongoose = require('mongoose');
const Joi = require('joi');
const groupsSchema = new mongoose.Schema({
    idGroup: { type: Number, unique: true },
    codeCampaignsGroup: Number,
    nameGroup: String,
    targetGroup: Number,
    collectedAmountGroup: { type: Number, default: 0 }
});

const groupsModel = mongoose.model("groups", groupsSchema);
exports.GroupModel = groupsModel;

exports.validGroup = (_bodyData) => {
    const joiSchema = Joi.object({
        idGroup: Joi.number().integer().required(),
        codeCampaignsGroup: Joi.number().integer().required(),
        nameGroup: Joi.string().min(2).max(15).required(),
        targetGroup: Joi.number().positive().required(),
        collectedAmountGroup: Joi.number().min(0)
    });
    return joiSchema.validate(_bodyData);
};

exports.validGroupForPut = (_bodyData) => {
    const joiSchema = Joi.object({
        idGroup: Joi.number().integer().forbidden(),
        codeCampaignsGroup: Joi.number().integer(),
        nameGroup: Joi.string().min(2).max(15),
        targetGroup: Joi.number().positive(),
        collectedAmountGroup: Joi.number()
    }).min(1).max(4);
    return joiSchema.validate(_bodyData);
};


