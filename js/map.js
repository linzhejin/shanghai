/**
 * 高德地图 JS API 2.0 — 参访点地图
 * 无 callback 依赖，自轮询 AMap 加载就绪
 */
(function () {
  'use strict';

  var CATEGORY_COLORS = {
    '红色印记': '#BE1E2D',
    '创新前沿': '#1E5FBB',
    '博物览胜': '#B8860B',
    '城市地标': '#0F766E'
  };

  var map = null;
  var infoWindow = null;

  // 轮询等待 AMap 就绪
  function waitForAmap(fn, n) {
    n = n || 0;
    if (typeof AMap !== 'undefined' && document.getElementById('map-container')) {
      fn();
    } else if (n < 80) {
      setTimeout(function () { waitForAmap(fn, n + 1); }, 400);
    } else {
      console.error('高德地图加载超时');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { waitForAmap(initMap); });
  } else {
    waitForAmap(initMap);
  }

  function initMap() {
    map = new AMap.Map('map-container', {
      zoom: 10,
      center: [121.47, 31.22],
      layers: [new AMap.TileLayer()]
    });
    map.addControl(new AMap.Scale());
    map.addControl(new AMap.ToolBar({ position: 'RT' }));

    fetch('data/sites.json')
      .then(function (res) { return res.json(); })
      .then(function (sites) {
        createMarkers(sites);
        fitMapToSites(sites);
      })
      .catch(function (err) {
        console.error('加载参访点数据失败:', err);
      });
  }

  function createMarkers(sites) {
    infoWindow = new AMap.InfoWindow({ offset: new AMap.Pixel(0, -30) });

    sites.forEach(function (site, i) {
      var color = CATEGORY_COLORS[site.category] || '#999';
      var el = document.createElement('div');
      el.innerHTML = '<span>' + (i + 1) + '</span>';
      el.style.cssText = 'width:26px;height:26px;border-radius:50%;background:' + color +
        ';color:#fff;display:flex;align-items:center;justify-content:center;' +
        'font-size:12px;font-weight:700;cursor:pointer;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)';

      var marker = new AMap.Marker({
        position: [site.lng, site.lat],
        content: el,
        offset: new AMap.Pixel(-13, -13),
        zIndex: 100
      });

      marker.on('click', (function (s) { return function () { showInfoWindow(s); }; })(site));
      marker.setMap(map);
    });
  }

  function showInfoWindow(site) {
    var imgs = '';
    site.images.forEach(function (img, j) {
      imgs += '<img src="' + img + '" alt="' + site.name + '"' +
        ' style="width:' + (j === 0 ? '100%' : '48%') + ';height:140px;object-fit:cover;' +
        'border-radius:2px;cursor:pointer;margin-bottom:4px;"' +
        ' onclick="window.open(\'' + img + '\')">';
    });

    var html = '<div style="max-width:360px;font-size:13px;line-height:1.6;">' +
      (imgs ? '<div style="margin-bottom:12px;display:flex;gap:4px;flex-wrap:wrap;">' + imgs + '</div>' : '') +
      '<h4 style="margin:0 0 4px;font-size:16px;color:#1A1A1A;">' + site.name + '</h4>' +
      '<p style="margin:0 0 4px;color:#8C8279;font-size:12px;">' + site.address + ' | ' + site.date + '</p>' +
      '<p style="margin:0 0 4px;color:#8C8279;font-size:11px;font-family:monospace;">' + site.lat + ', ' + site.lng + '</p>' +
      '<p style="margin:8px 0 0;color:#3D4045;font-size:13px;">' + site.description + '</p>' +
      '<a href="https://uri.amap.com/marker?position=' + site.lng + ',' + site.lat + '" target="_blank"' +
      ' style="display:inline-block;margin-top:10px;padding:4px 12px;border:1px solid #1E5FBB;' +
      'color:#1E5FBB;text-decoration:none;border-radius:2px;font-size:12px;">在高德地图中查看</a>' +
      '</div>';

    infoWindow.setContent(html);
    infoWindow.open(map, [site.lng, site.lat]);
  }

  function fitMapToSites(sites) {
    if (!sites.length) return;
    var minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    sites.forEach(function (s) {
      if (s.lng < minLng) minLng = s.lng;
      if (s.lng > maxLng) maxLng = s.lng;
      if (s.lat < minLat) minLat = s.lat;
      if (s.lat > maxLat) maxLat = s.lat;
    });
    var lngPad = (maxLng - minLng) * 0.1 || 0.05;
    var latPad = (maxLat - minLat) * 0.1 || 0.05;
    map.setBounds(new AMap.Bounds(
      [minLng - lngPad, minLat - latPad],
      [maxLng + lngPad, maxLat + latPad]
    ));
  }
})();
