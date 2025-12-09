const mongoose = require('mongoose');
const Joi = require('joi');

const donaterSchema = new mongoose.Schema({
    codeFundraiserDonater: { type: Number, unique: true },
    idDonater: Number,
    nameDonater: String,
    sumDonater: { type: Number, default: 0 }
})

const donatersModel = mongoose.model("donaters", donaterSchema);
exports.DonatersModel = donatersModel;

exports.validDonater = (_bodyData) => {
    const joiSchema = Joi.object({
        codeFundraiserDonater: Joi.number().required(),
        idDonater: Joi.number().required(),
        nameDonater: Joi.string().min(2).max(15).required(),
        sumDonater: Joi.number().min(0)
    })
    return joiSchema.validate(_bodyData);
}
exports.validDonaterForPut = (_bodyData) => {
    const joiSchema = Joi.object({
        codeFundraiserDonater: Joi.number(),
        idDonater: Joi.number().forbidden(),
        nameDonater: Joi.string().min(2).max(15),
        sumDonater: Joi.number()
    }).min(1).max(3);
    return joiSchema.validate(_bodyData);
}