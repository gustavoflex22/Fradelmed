(function () {
    'use strict';

    var FALLBACK_ID = 'rede-installments-fallback-wrapper';

    function getAjaxUrl() {
        return (window.redeDebitAjax && window.redeDebitAjax.ajaxurl)
            ? window.redeDebitAjax.ajaxurl
            : '/wp-admin/admin-ajax.php';
    }

    function getNonce() {
        return (window.redeDebitAjax && window.redeDebitAjax.nonce)
            ? window.redeDebitAjax.nonce
            : '';
    }

    function getInstallmentNonce() {
        return (window.redeDebitAjax && window.redeDebitAjax.installment_nonce)
            ? window.redeDebitAjax.installment_nonce
            : '';
    }

    function isCreditMode() {
        var sel = document.querySelector('#card_type_selector');
        return sel && sel.value === 'credit';
    }

    function reactInstallmentsVisible() {
        var blocks = document.querySelectorAll(
            '.lknIntegrationRedeForWoocommerceSelectBlocks:not(.lknIntegrationRedeForWoocommerceSelect3dsInstallments)'
        );
        for (var i = 0; i < blocks.length; i++) {
            var s = blocks[i].querySelector('select');
            if (s && s.options.length > 1) return true;
        }
        return false;
    }

    function fallbackExists() {
        return !!document.getElementById(FALLBACK_ID);
    }

    function removeFallback() {
        var el = document.getElementById(FALLBACK_ID);
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function updateSession(installments) {
        if (!window.jQuery) return;
        window.jQuery.ajax({
            url: getAjaxUrl(),
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'lkn_update_installment_session',
                payment_method: 'rede_debit',
                installments: installments,
                card_type: 'credit',
                nonce: getInstallmentNonce()
            }
        });
    }

    function getInjectionPoint() {
        // Prefer: the card type selector block
        var cardTypeBlock = document.querySelector('.lknIntegrationRedeForWoocommerceSelect3dsInstallments');
        if (cardTypeBlock && cardTypeBlock.parentNode) return cardTypeBlock;

        // Modern template fallback: parent div of #card_type_selector
        var sel = document.querySelector('#card_type_selector');
        if (sel) {
            var parent = sel.parentNode;
            if (parent && parent.parentNode) return parent;
        }

        return null;
    }

    function injectFallback(installments) {
        if (fallbackExists()) return;

        var anchor = getInjectionPoint();
        if (!anchor || !anchor.parentNode) return;

        var wrapper = document.createElement('div');
        wrapper.id = FALLBACK_ID;
        wrapper.className = 'lknIntegrationRedeForWoocommerceSelectBlocks';

        var labelText = 'Parcelas';
        if (window.redeDebitAjax && window.redeDebitAjax.translations && window.redeDebitAjax.translations.installments) {
            labelText = window.redeDebitAjax.translations.installments;
        }

        var label = document.createElement('label');
        label.textContent = labelText;
        wrapper.appendChild(label);

        var select = document.createElement('select');
        installments.forEach(function (opt) {
            var option = document.createElement('option');
            option.value = opt.key;
            option.textContent = opt.label;
            select.appendChild(option);
        });

        select.addEventListener('change', function () {
            updateSession(this.value);
        });

        wrapper.appendChild(select);
        anchor.parentNode.insertBefore(wrapper, anchor.nextSibling);
    }

    function fetchAndInject() {
        if (!isCreditMode()) { removeFallback(); return; }
        if (reactInstallmentsVisible()) { removeFallback(); return; }
        if (!window.jQuery) return;

        window.jQuery.ajax({
            url: getAjaxUrl(),
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'lkn_get_rede_debit_data',
                card_type: 'credit',
                nonce: getNonce()
            },
            success: function (response) {
                if (!response || !Array.isArray(response.installments) || response.installments.length <= 1) return;
                if (reactInstallmentsVisible()) { removeFallback(); return; }

                var installments = response.installments.map(function (opt) {
                    var div = document.createElement('div');
                    div.innerHTML = opt.label;
                    return { key: opt.key, label: div.textContent || div.innerText || '' };
                });

                injectFallback(installments);
            }
        });
    }

    // React to card type changes
    document.addEventListener('change', function (e) {
        if (!e.target || e.target.id !== 'card_type_selector') return;
        removeFallback();
        if (e.target.value === 'credit') {
            setTimeout(function () {
                if (!reactInstallmentsVisible()) fetchAndInject();
            }, 1200);
        }
    });

    // Watch DOM for when the payment form is rendered
    var observer = new MutationObserver(function () {
        if (!document.querySelector('#card_type_selector')) return;

        if (reactInstallmentsVisible() && fallbackExists()) {
            removeFallback();
            return;
        }

        if (isCreditMode() && !reactInstallmentsVisible() && !fallbackExists()) {
            fetchAndInject();
        }
    });

    function init() {
        observer.observe(document.body, { childList: true, subtree: true });

        // Retry checks on load — Safari can be slow to initialize Blocks
        [800, 2000, 4000, 7000].forEach(function (delay) {
            setTimeout(function () {
                if (!document.querySelector('#card_type_selector')) return;
                if (reactInstallmentsVisible() && fallbackExists()) { removeFallback(); return; }
                if (isCreditMode() && !reactInstallmentsVisible() && !fallbackExists()) fetchAndInject();
            }, delay);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
