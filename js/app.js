(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  // --- helpers -----------------------------------------------------------
  function parseHex(str) {
    if (typeof str !== 'string') {
      throw new Error('输入无效');
    }
    var s = str.replace(/0x/gi, '').replace(/[\s,;:_-]/g, '');
    if (s.length === 0) {
      return new Uint8Array(0);
    }
    if (!/^[0-9a-fA-F]+$/.test(s)) {
      throw new Error('含有非 Hex 字符（只允许 0-9、a-f、A-F，可带空格或 0x 前缀）');
    }
    if (s.length % 2 !== 0) {
      throw new Error('Hex 字符数量必须为偶数（每个字节 2 个字符）');
    }
    var out = new Uint8Array(s.length / 2);
    for (var i = 0; i < out.length; i++) {
      out[i] = parseInt(s.substring(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function toHex(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) {
      var h = bytes[i].toString(16);
      s += h.length < 2 ? '0' + h : h;
    }
    return s;
  }

  function setError(id, msg) {
    $(id).textContent = msg || '';
  }

  // --- menu --------------------------------------------------------------
  var menuItems = document.querySelectorAll('.menu-item');
  var panels = document.querySelectorAll('.panel');

  menuItems.forEach(function (item) {
    item.addEventListener('click', function () {
      menuItems.forEach(function (m) { m.classList.remove('active'); });
      panels.forEach(function (p) { p.classList.remove('active'); });
      item.classList.add('active');
      var target = $('panel-' + item.dataset.target);
      if (target) {
        target.classList.add('active');
      }
    });
  });

  // --- run actions -------------------------------------------------------
  var runners = {
    des: function () {
      setError('des-error', '');
      try {
        var input = parseHex($('des-input').value);
        var key = parseHex($('des-key').value);
        if (key.length !== 8) {
          throw new Error('DES 密钥必须是 8 字节（16 个 Hex 字符），当前为 ' + key.length + ' 字节');
        }
        $('des-output').value = toHex(window.DesCrypto.desEncrypt(input, key));
      } catch (e) {
        $('des-output').value = '';
        setError('des-error', e.message);
      }
    },

    tripledes: function () {
      setError('tripledes-error', '');
      try {
        var input = parseHex($('tdes-input').value);
        var key = parseHex($('tdes-key').value);
        if (key.length !== 24 && key.length !== 16) {
          throw new Error('3DES 密钥必须是 24 字节（48 个 Hex 字符）或 16 字节（32 个 Hex 字符），当前为 ' + key.length + ' 字节');
        }
        $('tdes-output').value = toHex(window.DesCrypto.tripleDesEncrypt(input, key));
      } catch (e) {
        $('tdes-output').value = '';
        setError('tripledes-error', e.message);
      }
    },

    md5: function () {
      setError('md5-error', '');
      try {
        var input = parseHex($('md5-input').value);
        $('md5-output').value = window.Md5Crypto.md5(input);
      } catch (e) {
        $('md5-output').value = '';
        setError('md5-error', e.message);
      }
    }
  };

  document.querySelectorAll('.run').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var fn = runners[btn.dataset.run];
      if (fn) {
        fn();
      }
    });
  });

  // click on readonly output selects all for easy copy
  document.querySelectorAll('textarea[readonly]').forEach(function (ta) {
    ta.addEventListener('click', function () {
      ta.select();
    });
  });
})();
