import fs from "fs";
const logger = (req, res, next) => {
    const log = `\nMethod: ${req.method} | URL: ${req.url} | Time: ${Date.now()}\n`;
    fs.appendFile("logger.txt", log, (error) => {
        // console.log(error);
    });
    next();
};
export default logger;
//# sourceMappingURL=logger.js.map