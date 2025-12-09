const mongoose = require('mongoose');
const Joi = require('joi');

const donationsSchema = new mongoose.Schema({
    codeDonation: { type: Number, unique: true },
    codeDonaterDonation: Number,
    sumDonation: Number
});

const donationsModel = mongoose.model("donations", donationsSchema);
exports.DonationsModel = donationsModel;

exports.validDonation = (_bodyData) => {
    const joiSchema = Joi.object({
        codeDonation: Joi.number().integer().required(),
        codeDonaterDonation: Joi.number().integer().required(),
        sumDonation: Joi.number().min(0).required()
    });
    return joiSchema.validate(_bodyData);
};
//אין צורך
// exports.validDonationForPut = (_bodyData) => {
//     const joiSchema = Joi.object({
//         codeDonation: Joi.number().integer().forbidden(),
//         codeDonaterDonation: Joi.number().integer(),
//         sumDonation: Joi.number().positive()
//     }).min(1).max(2);
//     return joiSchema.validate(_bodyData);
// };