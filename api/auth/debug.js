// TEMPORARY diagnostic endpoint — reveals no secret values, only whether
// they're set and their length/whitespace shape, to debug env var issues.
// Delete this file once the login issue is resolved.
module.exports = async (req, res) => {
    const mask = (value) => {
        if (value.length <= 4) return '*'.repeat(value.length);
        return `${value.slice(0, 2)}${'*'.repeat(value.length - 4)}${value.slice(-2)}`;
    };

    const describe = (value) => {
        if (value === undefined) return { set: false };
        return {
            set: true,
            length: value.length,
            hasLeadingOrTrailingSpace: value !== value.trim(),
            trimmedLength: value.trim().length,
            masked: mask(value),
        };
    };

    res.status(200).json({
        ADMIN_PASSWORD: describe(process.env.ADMIN_PASSWORD),
        SESSION_SECRET: describe(process.env.SESSION_SECRET),
        VERCEL_ENV: process.env.VERCEL_ENV || null,
    });
};
