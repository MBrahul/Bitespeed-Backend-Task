export const checkInputConstraints = (req, res, next) => {
    try {
        if (!req.body) {
            res.status(400).json({
                status: false,
                message: "Either phone or email should be given."
            });
            return;
        }
        const { email, phoneNumber } = req.body;
        if (!email && !phoneNumber) {
            res.status(400).json({
                status: false,
                message: "Either phone or email should be given."
            });
        }
        else next();

    } catch (error) {
        res.status(500).end("Something went wrong");
    }
}