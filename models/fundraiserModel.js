//מתרים
const mongoose = require('mongoose');
const Joi = require('joi');

const fundraisersSchema=new mongoose.Schema({
    idFundraiser:{type:Number,unique: true },
    nameFundraiser:String,
    codeGroupFundraiser:Number,
    collectedAmountFundraiser:{ type: Number, default: 0 }
    });

const fundraisersModel = mongoose.model("fundraisers",fundraisersSchema);
exports.FundraisersModel=fundraisersModel;

exports.validFundraiser = (_bodyData) => {
    const joiSchema = Joi.object({
        idFundraiser: Joi.number().integer().required(),
        nameFundraiser: Joi.string().min(2).max(15).required(),
        codeGroupFundraiser: Joi.number().integer().required(),
        collectedAmountFundraiser: Joi.number().positive().required()
    });
    return joiSchema.validate(_bodyData);
};

exports.validFundraiserForPut = (_bodyData) => {
    const joiSchema = Joi.object({
        idFundraiser: Joi.number().integer().forbidden(),
        nameFundraiser: Joi.string().min(2).max(15),
        codeGroupFundraiser: Joi.number().integer(),
        collectedAmountFundraiser: Joi.number().min(0)
    }).min(1).max(3);
    return joiSchema.validate(_bodyData);
};