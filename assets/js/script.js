document.addEventListener('DOMContentLoaded', function () {
    const formAgenda = document.getElementById('formAgenda');
    const inputNome = document.getElementById('nome');
    const selectServico = document.getElementById('servico');
    const inputData = document.getElementById('data');
    const selectHorario = document.getElementById('horario');
    const mensagemAgendamento = document.getElementById('mensagemAgendamento');
    const listaRegistros = document.getElementById('listaRegistros');

    // Elementos da Área do ADM
    const btnToggleAdm = document.getElementById('btnToggleAdm');
    const painelSenha = document.getElementById('painelSenha');
    const inputSenha = document.getElementById('inputSenha');
    const btnValidarSenha = document.getElementById('btnValidarSenha');
    const conteudoAdm = document.getElementById('conteudoAdm');
    const btnFecharAdm = document.getElementById('btnFecharAdm');

    // Senha padrão do Administrador (Você pode alterar aqui se quiser)
    const SENHA_ADMIN = "admin123";

    // Horários base das 09:00 às 20:00 (de hora em hora)
    const horariosBase = [
        "09:00", "10:00", "11:00", "12:00",
        "13:00", "14:00", "15:00", "16:00",
        "17:00", "18:00", "19:00", "20:00"
    ];

    // Carrega os agendamentos salvos no navegador (localStorage)
    function obterAgendamentos() {
        return JSON.parse(localStorage.getItem('studio_gobetti_agendamentos')) || [];
    }

    // Salva um novo agendamento
    function salvarAgendamento(novoAgendamento) {
        const agendamentos = obterAgendamentos();
        agendamentos.push(novoAgendamento);
        localStorage.setItem('studio_gobetti_agendamentos', JSON.stringify(agendamentos));
    }

    // Exibe mensagem de status no formulário da agenda
    function exibirMensagem(texto, tipo = 'sucesso') {
        mensagemAgendamento.textContent = texto;
        mensagemAgendamento.classList.remove('oculto', 'erro');
        if (tipo === 'erro') {
            mensagemAgendamento.classList.add('erro');
        }
    }

    // Renderiza a lista de agendamentos no painel do ADM
    function renderizarRegistros() {
        const agendamentos = obterAgendamentos();
        listaRegistros.innerHTML = '';

        if (agendamentos.length === 0) {
            listaRegistros.innerHTML = '<p class="nenhum-registro">Nenhum horário agendado no momento.</p>';
            return;
        }

        agendamentos.forEach(item => {
            const dataFormatada = item.data.split('-').reverse().join('/');
            const div = document.createElement('div');
            div.className = 'registro-item';
            div.innerHTML = `
                <div class="registro-info">
                    <strong>${item.nome}</strong> (${item.servico})
                </div>
                <div class="registro-data">
                    📅 ${dataFormatada} às ⏰ ${item.horario}
                </div>
            `;
            listaRegistros.appendChild(div);
        });
    }

    // Controle de Exibição do Painel ADM por Senha
    btnToggleAdm.addEventListener('click', function () {
        painelSenha.classList.toggle('oculto');
        conteudoAdm.classList.add('oculto');
        inputSenha.value = '';
    });

    btnValidarSenha.addEventListener('click', function () {
        if (inputSenha.value === SENHA_ADMIN) {
            painelSenha.classList.add('oculto');
            conteudoAdm.classList.remove('oculto');
            renderizarRegistros();
        } else {
            alert('Senha incorreta! Acesso negado.');
            inputSenha.value = '';
        }
    });

    btnFecharAdm.addEventListener('click', function () {
        conteudoAdm.classList.add('oculto');
        inputSenha.value = '';
    });

    // Atualiza o select de horários com base na data escolhida
    function atualizarHorariosDisponiveis() {
        const dataSelecionada = inputData.value;
        selectHorario.innerHTML = '<option value="" disabled selected>Selecione um horário</option>';

        if (!dataSelecionada) {
            selectHorario.innerHTML = '<option value="" disabled selected>Selecione uma data primeiro</option>';
            return;
        }

        // Pega os horários já reservados para esta data específica
        const agendamentos = obterAgendamentos();
        const horariosOcupados = agendamentos
            .filter(item => item.data === dataSelecionada)
            .map(item => item.horario);

        // Filtra os horários removendo os que já foram escolhidos
        const horariosDisponiveis = horariosBase.filter(h => !horariosOcupados.includes(h));

        if (horariosDisponiveis.length === 0) {
            selectHorario.innerHTML = '<option value="" disabled selected>Nenhum horário disponível para esta data</option>';
            return;
        }

        // Preenche o select com os horários livres
        horariosDisponiveis.forEach(hora => {
            const option = document.createElement('option');
            option.value = hora;
            option.textContent = hora;
            selectHorario.appendChild(option);
        });
    }

    // Evento disparado quando o usuário muda a data
    inputData.addEventListener('change', atualizarHorariosDisponiveis);

    // Confirma o agendamento diretamente na agenda
    formAgenda.addEventListener('submit', function (event) {
        event.preventDefault();

        const nome = inputNome.value.trim();
        const servico = selectServico.value;
        const data = inputData.value;
        const horario = selectHorario.value;

        if (!nome || !servico || !data || !horario) {
            exibirMensagem('Por favor, preencha todos os campos para agendar.', 'erro');
            return;
        }

        const horariosOcupados = obterAgendamentos()
            .filter(item => item.data === data)
            .map(item => item.horario);

        if (horariosOcupados.includes(horario)) {
            exibirMensagem('Este horário já foi reservado para a data escolhida.', 'erro');
            atualizarHorariosDisponiveis();
            return;
        }

        // Salva o agendamento na agenda
        salvarAgendamento({ nome, servico, data, horario });

        // Atualiza o painel do ADM caso esteja aberto
        if (!conteudoAdm.classList.contains('oculto')) {
            renderizarRegistros();
        }

        const dataFormatada = data.split('-').reverse().join('/');
        exibirMensagem(`Agendamento confirmado para ${nome} em ${dataFormatada} às ${horario} (${servico}).`, 'sucesso');

        // Limpa o formulário e reseta o select de horários
        formAgenda.reset();
        selectHorario.innerHTML = '<option value="" disabled selected>Selecione uma data primeiro</option>';
    });
});
