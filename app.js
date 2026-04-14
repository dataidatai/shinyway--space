// --- 多轮对话极速呈现执行引擎 ---
let isProcessing = false;

// 定义复杂的业务弹窗模板
const modalTemplates = {
    // 场景二：选校查校呈现
    schools: `
        <div class="uni-card">
            <div class="uni-title">🏫 帝国理工学院 (Imperial College London) | QS 2</div>
            <div class="uni-major">🎓 医疗机器人与图像干预 理学硕士 (Medical Robotics MSc)</div>
            <div class="uni-meta">
                <strong>专业背景:</strong> 电子工程、计算机科学或相关理工科背景<br>
                <strong>GPA要求:</strong> 英国二等一学位 (中国知名高校均分 80-85%)<br>
                <strong>语言要求:</strong> 雅思 7.0 (单项 6.5)
            </div>
            <div class="uni-alert">解读：学生目前雅思5.5，略有不足，需要重点跟进语言能力提升。</div>
        </div>
        <div class="uni-card">
            <div class="uni-title">🏫 爱丁堡大学 (The University of Edinburgh) | QS 22</div>
            <div class="uni-major">🎓 电子学 理学硕士 (Electronics MSc)</div>
            <div class="uni-meta">
                <strong>专业背景:</strong> 电子电气工程等高度相关理工科背景<br>
                <strong>GPA要求:</strong> Band C (中国优先名单院校均分 80%)<br>
                <strong>语言要求:</strong> 雅思 7.0 (单项 6.0)
            </div>
            <div class="uni-alert">解读：均分距离门槛有微小差距，可作为冲刺项目，建议通过文书强化软背景。</div>
        </div>
        <div class="uni-card">
            <div class="uni-title">🏫 伦敦国王学院 (King's College London) | QS 40</div>
            <div class="uni-major">🎓 移动与个人通信 理学硕士 (Personal Communications MSc)</div>
            <div class="uni-meta">
                <strong>专业背景:</strong> 电子工程、通信等背景<br>
                <strong>GPA要求:</strong> 英国二等一学位 (中国知名高校均分 80-85%)<br>
                <strong>语言要求:</strong> 雅思 6.5 (单项 6.0)
            </div>
            <div class="uni-alert">解读：作为核心主申稳妥项，结合学生84分的GPA，匹配度较高。</div>
        </div>
    `,
    // 场景三：用户画像呈现
    persona: `
        <div class="user-hologram">
            <div class="user-avatar-box">👤</div>
            <div class="user-info">
                <div class="user-name">王思琪  [ 重点关注客户 ]</div>
                <div class="user-grid">
                    <div class="user-stat"><span>建档日期</span><strong>2023年09月12日</strong></div>
                    <div class="user-stat"><span>个性偏好</span><strong>行动力强，但容易因语言成绩焦虑</strong></div>
                    <div class="user-stat"><span>雅思成绩记录</span><strong>5.5 (首考) ➔ 6.0 ➔ 6.5 (现阶段)</strong></div>
                    <div class="user-stat"><span>服务团队</span><strong>前期顾问：刘老师 | 文介导师：张老师</strong></div>
                    <div class="user-stat"><span>意向演变</span><strong>商科 (初期) ➔ 数字媒体交互 (最终决定)</strong></div>
                    <div class="user-stat"><span>下一步待办</span><strong>10月15日前需敲定最终简历并递交网申</strong></div>
                </div>
            </div>
        </div>
    `,
    // 场景四：文书框架呈现
    essay: `
        <div class="essay-framework">
            <div class="essay-point">
                <div class="essay-point-title">1. 核心经历提炼（结合学术抗压能力）</div>
                <div class="essay-content">该生提及大二时参与过一个乡村支教数字化改造项目。当时系统崩溃，她带头重构了整套流程。这能够很好地展现她的系统性问题解决能力以及团队领导力。</div>
            </div>
            <div class="essay-point">
                <div class="essay-point-title">2. 弱势板块转化（语言劣势的平替表达）</div>
                <div class="essay-content">访谈中谈到“英语口语容易紧张”。在文书主线上，我们可以弱化这一障碍，将其转化为她专注于“利用图像符号与交互技术解决无障碍沟通”的切入点。</div>
            </div>
            <div class="essay-point">
                <div class="essay-point-title">3. 院校动机结合</div>
                <div class="essay-content">以曼大为例，曼大的 HCI 实验室研究方向与她支教项目中的痛点高度重合。这样能完美形成逻辑闭环。</div>
            </div>
        </div>
    `,
    // 场景五：申请表单验证呈现
    application: `
        <div class="form-grid">
            <div class="form-field full"><div class="form-label">申请通道</div><div class="form-value status-ready">悉尼大学在线申请系统 (Sydney Univ Portal)</div></div>
            <div class="form-field"><div class="form-label">课程选择 (Course Code)</div><div class="form-value">MSc Robotics (C-0021A)</div></div>
            <div class="form-field"><div class="form-label">入学学期 (Term)</div><div class="form-value">2027 Semester 1</div></div>
            
            <div class="form-field"><div class="form-label">护照姓名 (Applicant Name)</div><div class="form-value">SIQI WANG</div></div>
            <div class="form-field"><div class="form-label">国籍 (Nationality)</div><div class="form-value">China</div></div>
            
            <div class="form-field"><div class="form-label">学术GPA (Academic Details)</div><div class="form-value">84.5%</div></div>
            <div class="form-field"><div class="form-label">语言能力 (English Proficiency)</div><div class="form-value status-pending">IELTS 条件录取阶段 (稍后提供)</div></div>
            
            <div class="form-field"><div class="form-label">机构代码 (Agent ID)</div><div class="form-value">SHINE-EDU-075A</div></div>
            <div class="form-field"><div class="form-label">申请材料 (Documents)</div><div class="form-value">4份 PDF 材料已自动装填</div></div>
        </div>
        <div class="submit-row">
            <button class="modal-btn" onclick="submitApplication()">确认无误，提交网申</button>
        </div>
    `
};

// 五个场景的剧本队列结构
const scenesQueue = {
    1: [ // 销售过程跟进
        { actor: 'user', text: '帮我检查一下客户张先生的最新跟进记录，看看有没有什么风险点。' },
        { actor: 'agent', state: 'researching', text: '好的，正在分析张先生的企业微信沟通日志...\n\n识别到异常：\n评估异常：客户目前面临竞品或替代方案干扰。客户在聊天中透露出对录取概率的担忧，并提到其他机构给出的承诺。' },
        { actor: 'user', text: '明白了。那该怎么跟进比较好？给点建议。' },
        { actor: 'agent', state: 'planning', text: '建议策略：\n\n1. 主动引导客户明确对比标准，聚焦其核心需求而非替代方案本身，例如询问‘您最看重的是录取成功率还是服务过程的便利性？’。\n2. 不贬低竞品，转而强调自身服务的独特价值与风险规避能力，例如通过提问‘您了解到的其他方案，在关键环节的责任划分是否清晰？’来凸显专业差异。\n3. 将干扰转化为决策契机，通过共情认可客户调研，再引导对比长期价值与隐性成本，例如反问‘如果为了等待不确定的结果而错过最佳准备期，哪个机会成本更高？’' }
    ],
    2: [ // 选校查校
        { actor: 'user', text: '我有个学生哈尔滨工程大学，现在大四，电气工程专业，GPA 84，雅思 5.5。帮我看看英国同专业或相关专业有哪些适合他。' },
        { actor: 'agent', state: 'researching', text: '你好！你的背景非常不错，哈尔滨工程大学作为优秀的 211 院校，在英国多数名校的认可度都很高；同时 84 分的 GPA 也是一个很有竞争力的成绩。\n\n结合你的电气/电子工程专业背景，我为你精准匹配了以下英国 Top 院校的强相关专业，涵盖了微电子、通信以及目前非常热门的机器人和机器学习方向：\n\n🎯 冲刺与顶级名校：\n* Imperial College London（帝国理工学院）\n* University College London（伦敦大学学院）\n\n✨ 核心主申院校：\n* The University of Edinburgh（爱丁堡大学）\n* King\'s College London（KCL）（伦敦国王学院）\n* The University of Manchester（曼彻斯特大学）\n* University of Bristol（布里斯托大学）\n\n有特别心仪的院校吗？' },
        { actor: 'user', text: '帝国理工和 UCL 的专业看着很心动，但我有点担心我的均分够不够冲刺？毕竟是 G5。如果冲刺的话，剩下的学校可以作为保底吗？' },
        { actor: 'agent', state: 'planning', text: '完全理解你的顾虑。冲刺帝国理工和 UCL 是完全合理且值得尝试的！对于 211 院校，IC 和 UCL 工程类专业的均分底线通常在 80-85 分之间，你的 84 分在硬件上已经跨过了初筛门槛。但 G5 竞争激烈，建议你在个人陈述（PS）中重点突出你的专业项目经历和科研能力。\n\n至于曼大、爱丁堡、布里斯托和 KCL，它们作为你的核心主申甚至保底是比较稳妥的。这几所学校的工程学院实力强劲，且对你的 GPA 背景非常友好。\n建议的策略是：G5 冲刺 + 王爱曼华主申/保底。需要我把这些专业都添加到你的当前项目中吗？' },
        { actor: 'user', text: '太好了，分析得很清晰。帮我把这些专业都一键收藏到当前项目里吧，我晚点仔细看下它们的雅思要求。' },
        { actor: 'agent', state: 'idle', text: '没问题，已为你将上述专业成功收藏至「学生项目」。\n\n你可以随时在学生的收藏项目中调出。如果后续准备好了软背景经历，随时发给我，我再帮你进一步进行评估！', 
          button: { label: '【查看已选专业】', action: () => openDataModal('已选专业档案', modalTemplates.schools) }
        }
    ],
    3: [ // 用户画像
        { actor: 'user', text: '帮我看下王思琪的信息。' },
        { actor: 'agent', state: 'idle', text: '好的，正在汇总王思琪同学的所有沟通足迹和服务记录...\n\n从咨询评估、语言学习进度到定校清单均已打包完成。',
          button: { label: '【查看王思琪的信息】', action: () => openDataModal('客户画像分析表', modalTemplates.persona) }
        }
    ],
    4: [ // 文书脑爆
        { actor: 'user', text: '给你发送一段王思琪的深度访谈录音，帮我提炼一下可以放进文书里的核心特质素材。' },
        { actor: 'agent', state: 'researching', text: '正在提取语音并转写文本请稍候...' },
        { actor: 'user', text: '好的。' },
        { actor: 'agent', state: 'planning', text: '转写完成！已经从中提取出展现领导力和问题解决能力的关键经历，排除了冗余寒暄。\n\n现在开始为你生成文书初步架构...',
          button: { label: '【查看文书框架】', action: () => openDataModal('文书框架草稿', modalTemplates.essay) }
        }
    ],
    5: [ // 申请递交
        { actor: 'user', text: '我之前选校的时候，把悉尼大学的机器人学专业收藏到了当前项目里。现在要帮她递交申请了，帮我把网申表调出来吧。' },
        { actor: 'agent', state: 'planning', text: '没问题！悉尼大学的网申系统非常完善，我已为你提取了该校机器人学专业的标准申请表结构。\n\n需要现在开始关联资料并自动填表吗？' },
        { actor: 'user', text: '好的，开始填吧。' },
        { actor: 'agent', state: 'planning', text: '好的，请稍等正在帮你自动填充学生的个人信息、教育背景以及我们之前准备好的文书及附件内容...\n\n填充完毕，请注意检查，确认无误后即可一键提交进入悉尼大学官网。',
          button: { label: '【预览申请表】', action: () => openDataModal('悉尼大学表单核对', modalTemplates.application) }
        }
    ]
};

// === 弹窗控制逻辑 ===
function openDataModal(title, contentHtml) {
    document.getElementById('data-modal').style.display = 'flex';
    document.getElementById('data-title').innerText = title;
    document.getElementById('data-content').innerHTML = contentHtml;
}

window.closeDataModal = function() {
    document.getElementById('data-modal').style.display = 'none';
}

window.submitApplication = function() {
    closeDataModal();
    const historyBox = document.getElementById('chat-history');
    addMsg(historyBox, 'user', '确认无误，提交吧。');
    
    setTimeout(() => {
        typeWriterChat(historyBox, '好的！已自动处理在线支付流程并成功递交给悉尼大学。您可以前往官网后台查询最新状态的反馈。', null, true);
    }, 600);
}

// === 自动执行器队列 ===
const sleep = ms => new Promise(r => setTimeout(r, ms));

window.triggerScenario = async function(sceneId) {
    if (isProcessing) return;
    isProcessing = true;

    // 锁死全部指令口
    document.querySelectorAll('.pixel-btn').forEach(btn => btn.style.pointerEvents = 'none');
    
    const queue = scenesQueue[sceneId];
    if (!queue) { isProcessing = false; restoreButtons(); return; }

    const historyBox = document.getElementById('chat-history');

    for (let act of queue) {
        if (act.actor === 'user') {
            addMsg(historyBox, 'user', act.text);
            await sleep(600); // 用户说话后小停滞
        } else if (act.actor === 'agent') {
            // 推送右脑状态，不等待其返回
            changeEngineState(act.state, '核心算子在极速重组数据...');
            await sleep(400); // 后端小反应时间
            
            await new Promise(resolve => {
                typeWriterChat(historyBox, act.text, () => {
                    // 如果有卡片，渲染附带按钮
                    if (act.button) {
                        renderActionButton(historyBox, act.button.label, act.button.action);
                    }
                    resolve();
                }, true); // force fasttyping
            });
            await sleep(1000); // 极速打字结束后，稍微停顿给观众吸收，再发下一条
        }
    }

    isProcessing = false;
    restoreButtons();
};

function renderActionButton(box, label, onClick) {
    const btn = document.createElement('button');
    btn.className = 'modal-btn';
    btn.innerText = label;
    btn.onclick = onClick;
    
    // 插入到最后一条消息框的下面
    box.lastElementChild.appendChild(document.createElement('br'));
    box.lastElementChild.appendChild(btn);
    box.scrollTop = box.scrollHeight;
}

function changeEngineState(state, detail) {
    fetch('/set-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state, detail })
    }).catch(() => {});
}

function addMsg(box, type, htmlContent) {
    const div = document.createElement('div');
    div.className = `msg ${type}`;
    div.innerHTML = htmlContent;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    return div;
}

// 暴力打字机呈现：提速版本防止冷场
function typeWriterChat(box, text, onComplete, fastMode = false) {
    const div = document.createElement('div');
    div.className = `msg agent`;
    box.appendChild(div);
    
    // 如果是 fastMode，每帧步进增加，降低 interval
    let chunkSize = fastMode ? 5 : 1;
    let delayParams = fastMode ? 10 : 30;

    let i = 0;
    function type() {
        if (i < text.length) {
            let limit = i + chunkSize;
            if(limit > text.length) limit = text.length;
            
            let sliced = text.substring(0, limit);
            div.innerHTML = sliced.replace(/\n/g, '<br>') + '<span class="caret"></span>';
            i = limit;
            
            box.scrollTop = box.scrollHeight;
            setTimeout(type, delayParams);
        } else {
            div.innerHTML = text.replace(/\n/g, '<br>');
            if(onComplete) onComplete();
        }
    }
    type();
}

function restoreButtons() {
    document.querySelectorAll('.pixel-btn').forEach(btn => btn.style.pointerEvents = 'auto');
}
