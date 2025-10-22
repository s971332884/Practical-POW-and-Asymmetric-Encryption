const crypto = require('crypto');

// --- 配置 ---
const NICKNAME = "Elliot";
const TARGET_PREFIXES = [
    { prefix: "0000", zeros: 4 }, // 目标：4个'0'开头
    { prefix: "00000", zeros: 5 }  // 目标：5个'0'开头
];

/**
 * 格式化纳秒为秒（高精度）
 * @param {Array<number>} hrtime - process.hrtime() 的结果 [seconds, nanoseconds]
 * @returns {number} 经过的时间（秒）
 */
function formatHrTime(hrtime) {
    return hrtime[0] + hrtime[1] / 1e9;
}

// --- PoW 函数 ---
function find_pow(nickname, targetPrefix, minZeros, initialNonce) {
    /**
     * 不断哈希 (昵称 + nonce) 直到哈希值以 targetPrefix 开头。
     */
    let nonce = initialNonce;
    
    // 使用高精度计时器
    const startHrTime = process.hrtime();
    let hashResult = "";
    let content = "";
    
    console.log(`\n--- 目标: ${minZeros} 个 '0' 开头 (${targetPrefix}) ---`);
    
    while (true) {
        // 1. 构造哈希内容: 昵称 + nonce
        content = `${nickname}${nonce}`;
        
        // 2. SHA-256 哈希
        // 使用 createHash 并指定 'hex' 输出格式
        hashResult = crypto.createHash('sha256').update(content).digest('hex');
        
        // 3. 检查条件
        if (hashResult.startsWith(targetPrefix)) {
            break;
        }
            
        // 4. 增加 nonce
        nonce++;
        
        // 可选：每隔一定数量的尝试打印进度
        // if (nonce % 1000000 === 0) {
        //     console.log(`尝试次数: ${nonce}. 当前哈希: ${hashResult.substring(0, 10)}...`);
        // }
    }

    // 5. 结果统计
    const elapsedHrTime = process.hrtime(startHrTime);
    const elapsedTime = formatHrTime(elapsedHrTime);
    
    console.log("\n[ PoW 成功! ]");
    console.log(`  - 目标: ${minZeros} 个 '0' 开头`);
    console.log(`  - 花费时间: ${elapsedTime.toFixed(4)} 秒`);
    console.log(`  - 尝试次数: ${nonce - initialNonce + 1} 次`);
    console.log(`  - Hash 内容: "${content}"`);
    console.log(`  - Hash 值: ${hashResult}`);
    
    return nonce; // 返回当前的 nonce，供下一个目标继续
}

// --- 主程序 ---
function main() {
    console.log(`开始 PoW 挑战，昵称: "${NICKNAME}"`);
    
    let currentNonce = 0; // 从 0 开始

    // 挑战 1: 4 个 '0'
    const challenge4 = TARGET_PREFIXES[0];
    currentNonce = find_pow(NICKNAME, challenge4.prefix, challenge4.zeros, currentNonce);

    // 挑战 2: 5 个 '0'
    // 注意：我们将从上一个成功的 nonce 的下一个值开始（currentNonce + 1）。
    // 如果要从 0 重新开始，请将下一行改为 `const nextNonce = 0;`
    const nextNonce = currentNonce + 1; 
    const challenge5 = TARGET_PREFIXES[1];
    find_pow(NICKNAME, challenge5.prefix, challenge5.zeros, nextNonce);
}

// 确保在 Node.js 环境中运行
if (typeof module !== 'undefined' && module.parent === null) {
    main();
}