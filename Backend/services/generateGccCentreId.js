import codes from './stateDistrictCodes.json' with { type: "json" };
import User from '../models/user.js';

export async function generateGccCentreId(state, district, number = null, packageName = "makkalsevaimaiyam") {
    if (!packageName || packageName === "") packageName = "makkalsevaimaiyam";

    const stateCode = (state || "GCC").substring(0, 3).toUpperCase();

    // Prefix for display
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
