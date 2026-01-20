document.addEventListener('DOMContentLoaded', () => {
    const homeScreen = document.getElementById('home-screen');
    const appContainer = document.getElementById('appContainer');
    const btnMonitor = document.getElementById('btnMonitor');
    const btnNoMonitor = document.getElementById('btnNoMonitor');

    // State
    let currentContractType = 'monitor'; // 'monitor' | 'no-monitor'

    const form = document.getElementById('contractForm');
    const previewArea = document.getElementById('contractPreview');
    const btnPreview = document.getElementById('btnPreview');
    const btnPrint = document.getElementById('btnPrint');

    // Navigation Logic
    function startApp(type) {
        currentContractType = type;
        homeScreen.style.display = 'none';
        appContainer.style.display = 'flex';

        const monitorFields = document.getElementById('monitorFields');
        const noMonitorFields = document.getElementById('noMonitorFields');

        if (type === 'monitor') {
            monitorFields.style.display = 'block';
            noMonitorFields.style.display = 'none';
        } else {
            monitorFields.style.display = 'none';
            noMonitorFields.style.display = 'block';
        }

        updatePreview(); // Ensure preview matches type
    }

    btnMonitor.addEventListener('click', () => startApp('monitor'));
    btnNoMonitor.addEventListener('click', () => startApp('no-monitor'));

    // Mapeamento dos campos
    const inputs = {
        locadorName: document.getElementById('locadorName'),
        locadorDoc: document.getElementById('locadorDoc'),
        clientName: document.getElementById('clientName'),
        clientDoc: document.getElementById('clientDoc'),
        // Address components
        clientStreet: document.getElementById('clientStreet'),
        clientNumber: document.getElementById('clientNumber'),
        clientComplement: document.getElementById('clientComplement'),
        clientNeighborhood: document.getElementById('clientNeighborhood'),
        clientCity: document.getElementById('clientCity'),
        clientState: document.getElementById('clientState'),

        clientPhone: document.getElementById('clientPhone'),

        // Monitor Fields
        eventDate: document.getElementById('eventDate'),
        timeStart: document.getElementById('timeStart'),
        timeEnd: document.getElementById('timeEnd'),

        // No Monitor Fields
        deliveryDate: document.getElementById('deliveryDate'),
        deliveryTime: document.getElementById('deliveryTime'),
        pickupDate: document.getElementById('pickupDate'),
        pickupTime: document.getElementById('pickupTime'),

        eventAddress: document.getElementById('eventAddress'),
        items: document.getElementById('items'),
        totalValue: document.getElementById('totalValue'),
        signalValue: document.getElementById('signalValue')
    };

    function formatDate(dateString) {
        if (!dateString) return '___/___/_____';
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('pt-BR');
    }

    function getTodayFullDate() {
        return new Date().toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    function getContractTemplate(data) {
        // Construct full address from components
        const parts = [];
        if (data.clientStreet) parts.push(data.clientStreet);
        if (data.clientNumber) parts.push(`nº ${data.clientNumber}`);
        if (data.clientComplement) parts.push(data.clientComplement);
        if (data.clientNeighborhood) parts.push(data.clientNeighborhood);
        if (data.clientCity) parts.push(data.clientCity);
        if (data.clientState) parts.push(data.clientState);

        const fullAddress = parts.length > 0 ? parts.join(', ') : '______________________________________________________________________';

        // Fallbacks for empty fields to maintain underscores
        const clientName = data.clientName || '________________________________________________';
        const clientDoc = data.clientDoc || '____________________';
        const clientAddress = fullAddress;
        const clientPhone = data.clientPhone || '____________________';

        const eventAddress = data.eventAddress || fullAddress || '________________________________________________';
        const responsible = data.clientName || '____________________';

        const items = data.items || '(Descreva os itens do kit aqui)';

        const totalValue = data.totalValue || '_____';
        const signalValue = data.signalValue || '_____';

        // --- TYPE SPECIFIC VARIABLES ---

        let clause2Text;
        let clause3Text;
        let clause11Text;

        if (currentContractType === 'no-monitor') {
            // NO MONITOR / DELIVERY
            const deliveryDate = formatDate(data.deliveryDate);
            const pickupDate = formatDate(data.pickupDate);
            const deliveryTime = data.deliveryTime || '__:__';
            const pickupTime = data.pickupTime || '__:__';

            clause2Text = `<strong>Cláusula 2ª.</strong> A entrega será realizada no dia: <strong>${deliveryDate}</strong> às <strong>${deliveryTime}</strong> horas. A retirada será no dia: <strong>${pickupDate}</strong> às <strong>${pickupTime}</strong> horas.`;

            clause3Text = `<strong>Cláusula 3ª.</strong> A locação dos equipamentos e/ou serviços objeto deste contrato será realizada pelo período de uma diária.`;

            clause11Text = `<strong>Cláusula 15ª.</strong> O CONTRATANTE declara receber os equipamentos em perfeito estado de funcionamento e conservação, assumindo total responsabilidade por qualquer dano, avaria, roubo ou furto que venha a ocorrer durante o período de locação, comprometendo-se a ressarcir a CONTRATADA pelo valor de mercado do equipamento, bem como pelos lucros cessantes durante o período de reposição.`;

        } else {
            // MONITOR / EVENT
            const eventDate = formatDate(data.eventDate);
            const timeStart = data.timeStart || '__:__';
            const timeEnd = data.timeEnd || '__:__';

            clause2Text = `<strong>Cláusula 2ª.</strong> O evento será realizado no dia: <strong>${eventDate}</strong>`; // Original Clause 2 content

            clause3Text = `<strong>Cláusula 3ª.</strong> O evento terá início às <strong>${timeStart}</strong> horas, encerrando-se às <strong>${timeEnd}</strong> horas.`;

            clause11Text = `<strong>Cláusula 15ª.</strong> Manter no local do evento no mínimo um monitor, a fim de realizar a montagem e desmontagem dos equipamentos, bem como auxiliar aos presentes na utilização do equipamento.`;
        }

        return `
        <div class="contract-header">
            <div class="contract-title">CONTRATO DE LOCAÇÃO DE EQUIPAMENTO ELETRÔNICO</div>
        </div>

        <div class="contract-body">
            <div class="contract-section-title">IDENTIFICAÇÃO DAS PARTES ENVOLVIDAS:</div>

            <p><strong>CONTRATANTE:</strong> ${clientName}, CPF nº: ${clientDoc}, situada à ${clientAddress}.</p>

            <p><strong>CONTRATADA:</strong> ${data.locadorName}, CPF nº ${data.locadorDoc}.</p>

            <p>As partes acima identificadas têm, entre si, justo e acertado o presente Contrato de Locação de Equipamento Eletrônico, que se regerá pelas cláusulas seguintes e pelas condições de pagamento descritas no presente.</p>

            <div class="contract-section-title">DO OBJETO DO CONTRATO</div>
            <p><strong>Cláusula 1ª.</strong> O presente instrumento tem como objeto a locação de equipamento eletrônico, descritos abaixo:</p>
            <p style="margin-left: 20px; font-style: italic; white-space: pre-wrap;">${items}</p>

            <div class="contract-section-title">DO EVENTO</div>
            <p>${clause2Text}</p>
            <p>Endereço do evento: ${eventAddress}.</p>
            <p>Responsável pelo evento: Sra./Sr. ${responsible}</p>
            <p>Telefones: ${clientPhone}</p>

            <p>${clause3Text}</p>
            <p>Parágrafo único. O tempo previsto para início e término do serviço deverá ser respeitado e em caso de atraso no início por parte do CONTRATANTE, a CONTRATADA se reserva o direito de encerrar as atividades no horário.</p>

            <p><strong>Cláusula 4ª.</strong> Se o CONTRATANTE desejar ampliar o horário da locação, deverá ser em comum acordo com a CONTRATADA, e caso haja acordo, será cobrada taxa extra.</p>

            <div class="contract-section-title">DAS OBRIGAÇÕES DO CONTRATANTE</div>
            <p><strong>Cláusula 5ª.</strong> O CONTRATANTE compromete-se a manter à disposição da CONTRATADA todos os meios necessários para execução dos serviços, ou seja, energia elétrica (127 volts), iluminação e local adequado para a realização das atividades.</p>

            <p><strong>Cláusula 6ª.</strong> Se o evento for realizado em condomínio ou prédio, o CONTRATANTE deverá avisar com antecedência aos seguranças e à portaria a chegada dos funcionários da CONTRATADA, facilitando a entrada com veículo nas dependências, para carga e descarga de material.</p>
            
            <p><strong>Cláusula 7ª.</strong> O CONTRATANTE deverá efetuar o pagamento na forma e condições estabelecidas na cláusula 16ª.</p>
            
            <p><strong>Cláusula 8ª.</strong> O CONTRATANTE deverá avisar com antecedência de no mínimo 48 horas em caso de alteração da data e horário do evento para que seja acordada nova data e horário, disponível com a agenda da CONTRATADA, desde que haja disponibilidade na mesma.</p>

            <div class="contract-section-title">DAS CONDIÇÕES PARA EXECUÇÃO DOS SERVIÇOS</div>
            <p><strong>Cláusula 9ª.</strong> O local de montagem dos equipamentos deve ser, obrigatoriamente, coberto, protegendo-os de sol e chuva.</p>
            
            <p><strong>Cláusula 10ª.</strong> No caso de utilização de sensor de movimentos (Kinect), o local de instalação não poderá receber incidência de luz solar direta, para garantir o funcionamento do equipamento.</p>

            <p><strong>Cláusula 11ª.</strong> Em eventos realizados ao ar livre, o CONTRATANTE deverá providenciar cobertura adequada e garantir as mesmas condições descritas acima, de forma a permitir o correto funcionamento dos equipamentos.</p>

            <p><strong>Cláusula 12ª.</strong> Caso qualquer dessas condições não seja atendida, a CONTRATADA não se responsabiliza por falhas, interrupções ou pela impossibilidade de realização total ou parcial dos serviços, não cabendo reembolso, desconto ou indenização. Nessa situação, a CONTRATADA poderá suspender ou encerrar as atividades, sem que isso configure descumprimento de contrato.</p>

            <div class="contract-section-title">DAS OBRIGAÇÕES DA CONTRATADA</div>
            <p><strong>Cláusula 13ª.</strong> É dever da CONTRATADA oferecer ao contratante a cópia do presente instrumento, contendo todas as especificidades da prestação de serviço contratado.</p>
            
            <p><strong>Cláusula 14ª.</strong> Se houver atraso por parte da CONTRATADA, esta deverá compensar ao final do período.</p>
            
            <p>${clause11Text}</p>

            <div class="contract-section-title">DO PREÇO E DAS CONDIÇÕES DE PAGAMENTO</div>
            <p><strong>Cláusula 16ª.</strong> O presente serviço será remunerado pela quantia total de <strong>R$ ${totalValue}</strong>, onde o CONTRATANTE fará o depósito/transferência/Pix de um sinal de <strong>R$ ${signalValue}</strong>. Em caso de cancelamento, este valor não é reembolsável. O mesmo pode ser utilizado como crédito para uma próxima contratação.</p>
            <p>Parágrafo único. O pagamento do valor restante deverá ser efetuado pelo CONTRATANTE em espécie ou via Pix, imediatamente após a instalação ou recebimento dos equipamentos devidamente testados e instalados.</p>

            <div class="contract-section-title">DA RESCISÃO IMOTIVADA</div>
            <p><strong>Cláusula 17ª.</strong> Se a desistência for por parte do CONTRATANTE haverá a perda do sinal dado.</p>
            
            <p><strong>Cláusula 18ª.</strong> Se a desistência for por parte da CONTRATADA, esta deverá ressarcir integralmente o valor do sinal dado pelo CONTRATANTE, salvo se ocorrer o previsto na Cláusula 8ª, não cabendo, nesse caso, nem a devolução do sinal de 20% (vinte por cento)</p>
            <p>Parágrafo único. Em caso de o CONTRATANTE não atender às especificações da Cláusula 5ª, e desejar cancelar o serviço, não haverá devolução do sinal para cobrir as custas de transporte.</p>

            <div class="contract-section-title">DAS CONDIÇÕES GERAIS</div>
            <p><strong>Cláusula 19ª.</strong> Fica compactuada entre as partes a total inexistência de vínculo trabalhista entre as partes contratantes, excluindo as obrigações previdenciárias e os encargos sociais, não havendo entre CONTRATADA e CONTRATANTE qualquer tipo de relação de subordinação.</p>

            <p><strong>Cláusula 20ª.</strong> Salvo com a expressa autorização do CONTRATANTE, não pode a CONTRATADA transferir ou subcontratar os serviços previstos neste instrumento, sob o risco de ocorrer à rescisão imediata.</p>

            <div class="contract-section-title">DO FORO</div>
            <p><strong>Cláusula 21ª.</strong> Para dirimir quaisquer controvérsias oriundas do presente contrato, as partes elegem o foro da comarca do Estado do Rio de Janeiro. Por estarem assim justos e contratados, firmam o presente instrumento, em duas vias de igual teor.</p>
            
            <br>
            <p style="text-align: right;">Rio de Janeiro, ${getTodayFullDate()}.</p>
            <br><br>

            <div class="contract-signatures">
                <div class="signature-block">
                    <strong>REPRESENTANTE LEGAL DA CONTRATADA</strong>
                </div>
                <div class="signature-block">
                    <strong>CONTRATANTE</strong>
                </div>
            </div>
        </div>
        `;
    }

    function updatePreview() {
        // Collect data
        const data = {};
        for (const [key, element] of Object.entries(inputs)) {
            data[key] = element.value;
        }

        previewArea.innerHTML = getContractTemplate(data);
    }

    // Calculate Signal (20%) automatically
    inputs.totalValue.addEventListener('blur', () => { // Calculate on blur to allow user to type freely first
        let value = inputs.totalValue.value;

        // Simple cleanup to parse number: remove R$, spaces, dots, and replace comma with dot
        let numericValue = parseFloat(value.replace(/[^\d,]/g, '').replace(',', '.'));

        if (!isNaN(numericValue)) {
            let signal = numericValue * 0.20;

            // Format back to PT-BR currency style
            inputs.signalValue.value = signal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            inputs.totalValue.value = numericValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
    });

    // Update on any input change
    form.addEventListener('input', updatePreview);

    // Manual update button
    btnPreview.addEventListener('click', updatePreview);

    // Print button
    btnPrint.addEventListener('click', () => {
        window.print();
    });

    // Initialize
    updatePreview();
});
