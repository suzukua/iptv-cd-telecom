
export async function onRequest(context) {
    let paths = context.params.domain || [];
    // 只允许一级或两级路径
    if (paths.length > 2) {
        return new Response("参数错误，请参考文档" + JSON.stringify(paths), { status: 404 });
    }
    if (paths.length === 2 && !['cu', 'cmcc'].includes(paths[1])) {
        return new Response(`参数错误: ${paths[1]}，请参考文档`, { status: 404 });
    }
    let fileName = 'udpxy_iptv.m3u8';
    if (paths[1] === 'cu') {
        fileName = 'cu_udpxy_iptv.m3u8';
    } else if (paths[1] === 'cmcc') {
        fileName = 'cmcc_udpxy_iptv.m3u8';
    }
    const response = await fetch(`https://iptv.zsdc.eu.org/home/${fileName}`, {
        method: 'GET',
    });
    let m3uText = await response.text();
    let url = new URL(context.request.url)
    if (url.searchParams.get("aptv")) {
        m3uText = m3uText.replaceAll("{utc:YmdHMS}-{utcend:YmdHMS}", "${(b)yyyyMMddHHmmss}-${(e)yyyyMMddHHmmss}")
    }
    const parts = paths[0].split('-');
    const schema = parts.length > 1 ? parts[0] : 'http';
    const domain = parts.length > 1 ? parts[1] : parts[0];
    m3uText = m3uText.replaceAll("http://192.168.100.1:4022", `${schema}://${domain}`)

    const fcc = url.searchParams.get("fcc")
    const r2hToken = url.searchParams.get("r2hToken")

    // 获取黑名单过滤参数
    const excludeParam = url.searchParams.get("exclude")

    let rtspProxy = url.searchParams.get("rtspProxy")
    if (rtspProxy && !rtspProxy.startsWith("http")) {
        rtspProxy = `http://${rtspProxy}`;
    }

    // 黑名单过滤频道
    if (excludeParam) {
        const keywords = excludeParam.split(',').map(k => k.trim())
        const out = []
        let pending = []  // 缓存 #KODIPROP 行，等 #EXTINF 确认是否保留
        let drop = false

        for (const line of m3uText.split("\n")) {
            if (line.startsWith("#KODIPROP")) {
                pending.push(line)
            } else if (line.startsWith("#EXTINF")) {
                const name = ((line.match(/tvg-name="([^"]*)"/) || [])[1] || "").toLowerCase()
                drop = keywords.some(k => name.includes(k.toLowerCase()))
                if (!drop) out.push(...pending, line)
                pending = []
            } else {
                if (!drop) out.push(line)
                if (!line.startsWith("#")) drop = false  // URL行之后重置
            }
        }
        m3uText = out.join("\n")
    }

    let lines = m3uText.split("\n")

    // 处理其他参数（fcc, rtspProxy等）
    lines.forEach(function(line,index){
        if (fcc && line.indexOf("/udp/") > 0) {
            let url = new URL(line)
            line = (line += `${url.searchParams.size > 0 ? '&' : '?'}fcc=${fcc}`);
            if (r2hToken) {
                url = new URL(line)
                line = (line += `${url.searchParams.size > 0 ? '&' : '?'}r2h-token=${r2hToken}`);
            }
        }
        if (rtspProxy && line.indexOf("catchup-source=\"rtsp://") > 0) {
            line = line.replaceAll("catchup-source=\"rtsp://", `catchup-source="${rtspProxy}/rtsp/`);
            if (r2hToken) {
                const match = line.match(/catchup-source="([^"]+)"/);
                if (match) {
                    let url = new URL(match[1]);
                    let tmp = `${match[1]}${url.searchParams.size > 0 ? '&' : '?'}r2h-token=${r2hToken}`;
                    line = line.replaceAll(match[1], tmp);
                }
            }
        }
        lines[index] = line;
    })
    m3uText = lines.join("\n")

    return new Response(m3uText);
}