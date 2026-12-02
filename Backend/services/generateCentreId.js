import codes from './stateDistrictCodes.json' with { type: "json" };
import User from '../models/user.js';

export async function generateCentreId(state, district, number = null, packageName = "makkalsevaimaiyam") {
    if (!packageName || packageName === "") packageName = "makkalsevaimaiyam";

    const stateInfo = codes[state];
    if (!stateInfo) throw new Error("Invalid state");
    const stateCode = stateInfo.code;

    const districtCode = stateInfo.districts[district];
    if (!districtCode) throw new Error("Invalid district");

    // Prefix for display: e.g. TN/MSM
    const prefix = `${stateCode}/MSM`;

    let nextNumber;

    if (number !== null) {
        nextNumber = number;
    } else {
        const regex = new RegExp(`^${stateCode}/MSM/\\d+$`);

        const lastUser = await User.aggregate([
            { $match: { centre_id: { $regex: regex } } },
            {
                $project: {
                    num: {
                        $toInt: { $arrayElemAt: [{ $split: ["$centre_id", "/"] }, -1] }
                    }
                }
            },
            { $sort: { num: -1 } },
            { $limit: 1 }
        ]);

        if (lastUser.length > 0) {
            nextNumber = lastUser[0].num + 1;
        } else {
            nextNumber = 3000;
        }
    }

    return `${prefix}/${nextNumber}`;
}
