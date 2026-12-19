import winston from 'winston' 
import fs from 'fs'; 
 
// Create logs directory if it doesn't exist 
const logsDir = 'logs'; 
if (!fs.existsSync(logsDir)) { 
  fs.mkdirSync(logsDir); 
} 
 
// Configure Winston logger 
const logger = winston.createLogger({ 
  level: 'info', 
  format: winston.format.combine( 
    winston.format.timestamp(), 
    winston.format.errors({ stack: true }), 
    winston.format.json() 
  ), 
  defaultMeta: { service: 'student management' }, 
  transports: [ 
    // Write all logs to console 
    new winston.transports.Console({ 
      format: winston.format.combine( 
        winston.format.colorize(), 
        winston.format.simple() 
      ) 
    }), 
    // Write all logs to file 
    new winston.transports.File({ filename: 'logs/error.log', 
level: 'error' }), 
  ], 
}); 
 
export default logger; 