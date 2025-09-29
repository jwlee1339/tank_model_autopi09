// js/DataReader.js

import { Utils } from "./utils.js";

/**
 * Parses a single line of text from a time series file.
 * @param {string} line - e.g., "05 2024-05-01T00:00 43.31"
 * @returns {{AreaNo: string, ObsTime: Date, Value: number} | null}
 */
function parseLine(line) {
    const parts = line.split(/\s+/);
    if (parts.length < 3) {
        console.warn(`Skipping malformed line: ${line}`);
        return null;
    }
    const AreaNo = parts[0];
    const s = parts[1].replace('T', ' ');
    const ObsTime = Utils.StringToDateTime(s);
    const Value = parseFloat(parts[2]);

    if (isNaN(Value)) {
        console.warn(`Skipping line with invalid value: ${line}`);
        return null;
    }

    return { AreaNo, ObsTime, Value };
}

/**
 * Parses the entire text content of a time series data file.
 * @param {string} text - The text content of the file.
 * @returns {{AreaNo: string, ObsTime: Date, Value: number}[]}
 */
function parseData(text) {
    if (!text) return [];
    return text.split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith(';'))
        .map(parseLine)
        .filter(record => record !== null); // Filter out any null records from malformed lines
}

/** 
 * A generic function to read and parse time series data from a given URL.
 * @param {string} url - The URL of the data source.
 * @param {string} readerName - The name of the reader for logging purposes (e.g., "ReadData").
 * @returns {Promise<({AreaNo: string, ObsTime: Date, Value: number}[])>}
 */
export function readAndParseData(url, readerName) {
    return new Promise((resolve, reject) => {
        console.log(`${readerName}(), URL=${url}`);
        $.ajax({
            url: url,
            type: "GET",
            dataType: "text",
            success: (text) => resolve(parseData(text)),
            error: (xhr, status, errorThrow) => {
                console.error(`${readerName}() 資料錯誤! Error: ${errorThrow}, Status: ${status}`);
                reject(new Error(`Failed to load ${url}: ${status}`));
            },
            timeout: 10000 // 10 seconds
        });
    });
}