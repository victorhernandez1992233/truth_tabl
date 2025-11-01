// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {

    // 1. Obtener los elementos del DOM
    const input = document.getElementById('expressionInput');
    const button = document.getElementById('generateBtn');
    const container = document.getElementById('tableContainer');

    // 2. Añadir el 'escuchador' de evento al botón
    button.addEventListener('click', generateTable);
    input.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            generateTable();
        }
    });

    function generateTable() {
        const expression = input.value;
        if (!expression) {
            container.innerHTML = "<p style='color: red;'>Por favor, introduce una expresión.</p>";
            return;
        }

        try {
            // 3. Identificar las variables (p, q, r...)
            // Usamos una RegEx para encontrar letras únicas y las ordenamos
            const variables = [...new Set(expression.match(/\b[a-z]\b/gi) || [])].sort();
            const numVars = variables.length;

            if (numVars === 0) {
                container.innerHTML = "<p style='color: red;'>No se encontraron variables (p, q, etc.).</p>";
                return;
            }

            // 4. Generar las combinaciones de Verdadero/Falso
            const combinations = [];
            const numRows = Math.pow(2, numVars);

            for (let i = 0; i < numRows; i++) {
                const combo = {};
                // Convierte 'i' a binario y rellena con ceros
                const binaryString = i.toString(2).padStart(numVars, '0');
                
                for (let j = 0; j < numVars; j++) {
                    // '1' es Verdadero (true), '0' es Falso (false)
                    combo[variables[j]] = binaryString[j] === '1';
                }
                combinations.push(combo);
            }

            // 5. Evaluar la expresión para cada combinación
            const results = [];
            const normalizedExpr = normalizeExpression(expression);
            
            for (const combo of combinations) {
                // Esta es la parte más "mágica"
                // Usamos 'new Function()' para evaluar la expresión de forma segura
                // Le pasamos las variables (p, q...) como argumentos
                const context = Object.keys(combo);
                const values = Object.values(combo);
                
                // Crea una función como: new Function('p', 'q', 'return p && (q || !p)')
                const evaluator = new Function(...context, `return ${normalizedExpr};`);
                
                // Llama a la función con los valores (true, false...)
                const result = evaluator(...values);
                results.push(result);
            }

            // 6. Crear y mostrar la tabla HTML
            renderTable(variables, combinations, results, expression);

        } catch (error) {
            console.error(error);
            container.innerHTML = `<p style='color: red;'>Error en la expresión: ${error.message}</p>`;
        }
    }

    /**
     * Convierte la expresión lógica (AND, OR, NOT) a operadores de JavaScript (&&, ||, !)
     */
    function normalizeExpression(expr) {
        return expr
            .replace(/\bAND\b/gi, '&&') // \b = Límite de palabra (para no reemplazar "pANDq")
            .replace(/\bOR\b/gi, '||')
            .replace(/\bNOT\b/gi, '!')
            .replace(/<->/g, '===') // Soporte simple para bicondicional
            .replace(/->/g, '<=');  // Soporte simple para condicional (p -> q es !p || q, que es equivalente a p <= q en JS bool)
    }

    /**
     * Dibuja la tabla en el DOM
     */
    function renderTable(variables, combinations, results, expression) {
        let html = '<table>';
        
        // Encabezados de la tabla
        html += '<thead><tr>';
        for (const v of variables) {
            html += `<th>${v}</th>`;
        }
        html += `<th>${expression}</th>`;
        html += '</tr></thead>';

        // Cuerpo de la tabla (filas)
        html += '<tbody>';
        for (let i = 0; i < combinations.length; i++) {
            html += '<tr>';
            const combo = combinations[i];
            
            // Valores de las variables (T o F)
            for (const v of variables) {
                html += `<td class="${combo[v]}">${combo[v] ? 'V' : 'F'}</td>`;
            }
            
            // Resultado final (T o F)
            const result = results[i];
            html += `<td class="${result} bold">${result ? 'V' : 'F'}</td>`;
            
            html += '</tr>';
        }
        html += '</tbody></table>';

        container.innerHTML = html;

        // Pequeña corrección de estilo para las clases 'true' y 'false'
        // (El CSS no puede ver las clases 'true'/'false' directamente, así que usamos 'V'/'F')
        document.querySelectorAll('td.true, td.false').forEach(td => {
            td.classList.remove('true', 'false');
            if (td.textContent === 'V') {
                td.classList.add('true');
            } else {
                td.classList.add('false');
            }
        });
    }
});